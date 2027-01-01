import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Separator } from '../components/ui/separator';
import { Switch } from '../components/ui/switch';
import { Textarea } from '../components/ui/textarea';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Award, Check, Plus, Star, Trash2 } from 'lucide-react';

/**
 * Assignable account roles for self-service profile updates.
 * ADMIN is intentionally excluded because the backend rejects self-assignment to ADMIN.
 */
const ROLES = [
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'REVIEWER', label: 'Reviewer' },
];

/**
 * Proficiency levels supported by the backend SkillLevel enum.
 */
const SKILL_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

/**
 * Builds the editable form state from a UserDto returned by `/api/me`.
 * Normalizes nullable fields into controlled input values so React inputs never switch
 * between uncontrolled and controlled states.
 *
 * @param {object | null} user The authenticated user object from AuthContext.
 * @returns {object} Initialized form state for the profile editor.
 */
function toFormState(user) {
  return {
    name: user?.name ?? '',
    bio: user?.bio ?? '',
    role: user?.role ?? 'DEVELOPER',
    yearsExperience: user?.yearsExperience ?? '',
    availableForReview: Boolean(user?.availableForReview),
    skills: (user?.skills ?? []).map((skill) => ({
      techStackId: skill.techStackId,
      techStackName: skill.techStackName,
      level: skill.level ?? 'INTERMEDIATE',
      strongIn: Boolean(skill.strongIn),
    })),
  };
}

/**
 * Profile page for viewing and updating the signed-in user's PeerPatch profile.
 * Uses shadcn UI components, loads available tech stacks on mount,
 * and persists changes via `PUT /api/me`.
 */
export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState(() => toFormState(user));
  const [techStacks, setTechStacks] = useState([]);
  const [selectedStackId, setSelectedStackId] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: string }

  // Load the catalog of selectable tech stacks once on mount for the skill picker.
  useEffect(() => {
    api.get('/tech-stacks')
      .then(({ data }) => setTechStacks(data))
      .catch(() => setTechStacks([]));
  }, []);

  // Derive initials for the avatar fallback when no avatar image is available.
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.username?.[0]?.toUpperCase() ?? '?';

  // Filter out stacks already added to avoid duplicate entries in the user's skill list.
  const addedStackIds = new Set(form.skills.map((s) => s.techStackId));
  const availableStacks = techStacks.filter((ts) => !addedStackIds.has(ts.id));

  /**
   * Updates a single top-level field in the profile form and clears stale feedback.
   *
   * @param {string} field - Key in the form state to update.
   * @param {*} value - New value for the field.
   */
  const updateField = (field, value) => {
    setStatus(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /**
   * Appends the currently selected tech stack to the user's skills list
   * with default proficiency (`INTERMEDIATE`) so they can refine it inline.
   */
  const handleAddSkill = () => {
    const stackId = Number(selectedStackId);
    const stack = techStacks.find((ts) => ts.id === stackId);
    if (!stack) return;

    setStatus(null);
    setForm((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          techStackId: stack.id,
          techStackName: stack.name,
          level: 'INTERMEDIATE',
          strongIn: false,
        },
      ],
    }));
    setSelectedStackId('');
  };

  /**
   * Updates `level` or `strongIn` on an existing skill row by its techStackId.
   *
   * @param {number} techStackId - Identifier of the skill row being edited.
   * @param {object} patch - Partial fields (`level` or `strongIn`) to merge.
   */
  const handleSkillChange = (techStackId, patch) => {
    setStatus(null);
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) =>
        skill.techStackId === techStackId ? { ...skill, ...patch } : skill
      ),
    }));
  };

  /**
   * Removes a skill from the form; the backend deletes the row on save via orphanRemoval.
   *
   * @param {number} techStackId - Identifier of the tech stack to remove.
   */
  const handleRemoveSkill = (techStackId) => {
    setStatus(null);
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill.techStackId !== techStackId),
    }));
  };

  /**
   * Submits the profile update payload to `PUT /api/me` and refreshes AuthContext
   * so shared UI elements (such as the navbar avatar and name) reflect the saved changes.
   *
   * @param {React.FormEvent} event - Form submit event.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);

    // Send null for blank yearsExperience so backend validation (@Min(0) @Max(50)) treats it as unset.
    const parsedExperience =
      form.yearsExperience === '' || form.yearsExperience === null
        ? null
        : Number(form.yearsExperience);

    const payload = {
      name: form.name,
      bio: form.bio,
      // Omit role for ADMIN accounts so saving other fields does not trigger a 403 from the backend.
      ...(user?.role !== 'ADMIN' ? { role: form.role } : {}),
      yearsExperience: parsedExperience,
      availableForReview: form.availableForReview,
      skills: form.skills.map(({ techStackId, level, strongIn }) => ({
        techStackId,
        level,
        strongIn,
      })),
    };

    try {
      const { data } = await api.put('/me', payload);
      setForm(toFormState(data));
      await refresh();
      setStatus({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      const message = err.response?.data?.message || 'Could not update profile. Please try again.';
      setStatus({ type: 'error', message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Identity summary card (GitHub-synced avatar & username + reputation) */}
      <Card className="glass-card bg-white/85 dark:bg-white/5 border-zinc-200 dark:border-white/10 ring-0 text-zinc-900 dark:text-white py-5">
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border border-zinc-200 dark:border-white/10">
              <AvatarImage src={user?.avatarUrl} alt={user?.username} />
              <AvatarFallback className="bg-brand-gradient text-white text-lg font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">{user?.name || user?.username}</h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">@{user?.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-violet-300 border-violet-500/30 hover:bg-violet-600/20">
              {user?.role ?? 'DEVELOPER'}
            </Badge>
            <Badge
              variant="secondary"
              className="bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              {user?.reputationTotal ?? 0} rep
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Editable profile form */}
      <form onSubmit={handleSubmit}>
        <Card className="glass-card bg-white/85 dark:bg-white/5 border-zinc-200 dark:border-white/10 ring-0 text-zinc-900 dark:text-white py-6 gap-6">
          <CardHeader className="px-6">
            <CardTitle className="text-base font-semibold text-zinc-900 dark:text-white">Profile details</CardTitle>
            <CardDescription className="text-zinc-600 dark:text-zinc-400">
              Update your public PeerPatch details and reviewer availability.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 space-y-5">
            {/* Display name */}
            <div className="space-y-2">
              <Label htmlFor="profile-name" className="text-zinc-700 dark:text-zinc-300">
                Display name
              </Label>
              <Input
                id="profile-name"
                maxLength={100}
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Your name"
                className="bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-500 focus-visible:ring-violet-500"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="profile-bio" className="text-zinc-700 dark:text-zinc-300">
                Bio
              </Label>
              <Textarea
                id="profile-bio"
                rows={3}
                maxLength={1000}
                value={form.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                placeholder="Tell peers about your background and what you like reviewing…"
                className="bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-500 focus-visible:ring-violet-500"
              />
            </div>

            {/* Role & years of experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-role" className="text-zinc-700 dark:text-zinc-300">
                  Role
                </Label>
                {user?.role === 'ADMIN' ? (
                  <Input
                    id="profile-role"
                    value="ADMIN"
                    disabled
                    className="bg-zinc-100 dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400"
                  />
                ) : (
                  <Select
                    value={form.role}
                    onValueChange={(value) => updateField('role', value)}
                  >
                    <SelectTrigger
                      id="profile-role"
                      className="w-full h-9 bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus-visible:ring-violet-500"
                    >
                      <SelectValue>
                        {ROLES.find((r) => r.value === form.role)?.label ?? form.role}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white">
                      {ROLES.map((r) => (
                        <SelectItem
                          key={r.value}
                          value={r.value}
                          className="focus:bg-zinc-100 dark:focus:bg-white/10 focus:text-zinc-900 dark:focus:text-white"
                        >
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-experience" className="text-zinc-700 dark:text-zinc-300">
                  Years of experience
                </Label>
                <Input
                  id="profile-experience"
                  type="number"
                  min={0}
                  max={50}
                  value={form.yearsExperience}
                  onChange={(e) => updateField('yearsExperience', e.target.value)}
                  placeholder="e.g. 3"
                  className="bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-500 focus-visible:ring-violet-500"
                />
              </div>
            </div>

            {/* Availability toggle */}
            <div className="flex items-center justify-between gap-4 rounded-lg bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 px-4 py-3">
              <div className="space-y-0.5">
                <Label htmlFor="profile-available" className="text-zinc-900 dark:text-zinc-200 cursor-pointer">
                  Available for code reviews
                </Label>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Appear in reviewer matching for open review requests.
                </p>
              </div>
              <Switch
                id="profile-available"
                checked={form.availableForReview}
                onCheckedChange={(checked) => updateField('availableForReview', checked)}
                className="data-checked:bg-violet-600 data-unchecked:bg-zinc-300 dark:data-unchecked:bg-white/15"
              />
            </div>

            <Separator className="bg-zinc-200 dark:bg-white/10" />

            {/* Tech stack skills */}
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Skills & tech stack</h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Add technologies you work with to get matched with relevant review requests.
                </p>
              </div>

              {/* Add skill bar */}
              <div className="flex gap-2">
                <Select
                  value={selectedStackId}
                  onValueChange={(value) => setSelectedStackId(value ?? '')}
                  disabled={availableStacks.length === 0}
                >
                  <SelectTrigger
                    aria-label="Select a tech stack to add"
                    className="flex-1 h-9 bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus-visible:ring-violet-500"
                  >
                    <SelectValue>
                      {techStacks.find((ts) => String(ts.id) === selectedStackId)?.name ??
                        (availableStacks.length > 0
                          ? 'Select a tech stack…'
                          : 'All tech stacks added')}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-60 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white">
                    {availableStacks.map((ts) => (
                      <SelectItem
                        key={ts.id}
                        value={String(ts.id)}
                        className="focus:bg-zinc-100 dark:focus:bg-white/10 focus:text-zinc-900 dark:focus:text-white"
                      >
                        {ts.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAddSkill}
                  disabled={!selectedStackId}
                  className="h-9 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/10 dark:hover:bg-white/15 text-zinc-900 dark:text-white border border-zinc-200 dark:border-white/10 gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>

              {/* Selected skills list */}
              {form.skills.length === 0 ? (
                <p className="text-sm text-zinc-500 py-2">No skills added yet.</p>
              ) : (
                <div className="space-y-2">
                  {form.skills.map((skill) => (
                    <div
                      key={skill.techStackId}
                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-lg bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 px-3 py-2"
                    >
                      <span className="text-sm font-medium text-zinc-900 dark:text-white min-w-0 truncate">
                        {skill.techStackName}
                      </span>

                      <div className="flex items-center gap-2 ml-auto">
                        <Select
                          value={skill.level}
                          onValueChange={(value) =>
                            handleSkillChange(skill.techStackId, { level: value })
                          }
                        >
                          <SelectTrigger
                            size="sm"
                            aria-label={`${skill.techStackName} proficiency`}
                            className="h-8 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-xs text-zinc-700 dark:text-zinc-200 focus-visible:ring-violet-500"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white">
                            {SKILL_LEVELS.map((lvl) => (
                              <SelectItem
                                key={lvl}
                                value={lvl}
                                className="text-xs focus:bg-zinc-100 dark:focus:bg-white/10 focus:text-zinc-900 dark:focus:text-white"
                              >
                                {lvl}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {/* Toggle strongIn flag to highlight core strengths */}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleSkillChange(skill.techStackId, { strongIn: !skill.strongIn })
                          }
                          className={
                            skill.strongIn
                              ? 'bg-violet-600/15 border-violet-500/40 text-violet-700 hover:bg-violet-600/20 dark:bg-violet-600/25 dark:border-violet-500/50 dark:text-violet-200 dark:hover:bg-violet-600/30 dark:hover:text-white'
                              : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:bg-white/5 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10'
                          }
                        >
                          <Star className={`w-3.5 h-3.5 ${skill.strongIn ? 'fill-violet-500 dark:fill-violet-300' : ''}`} />
                          Strong
                        </Button>

                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Remove ${skill.techStackName}`}
                          onClick={() => handleRemoveSkill(skill.techStackId)}
                          className="text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="px-6 py-4 bg-zinc-50/80 dark:bg-white/5 border-t border-zinc-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-h-5 text-sm">
              {status?.type === 'success' && (
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <Check className="w-4 h-4" />
                  {status.message}
                </span>
              )}
              {status?.type === 'error' && (
                <span className="text-red-600 dark:text-red-400">{status.message}</span>
              )}
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="bg-brand-gradient hover:opacity-90 text-white font-medium"
            >
              {saving ? 'Saving…' : 'Save profile'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}