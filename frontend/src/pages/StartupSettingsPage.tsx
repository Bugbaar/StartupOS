import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { updateStartupDetails, deleteExistingStartup, clearStartupError } from '../features/startupSlice';
import { validateStartupName, validateWebsite, validateTeamSize } from '../utils/validation';
import { FormInput } from '../components/ui/FormInput';
import { Button } from '../components/ui/Button';
import { Building, Globe, Users, Save, Trash2, ShieldAlert } from 'lucide-react';

export const StartupSettingsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStartup, role, isLoading, error } = useAppSelector((state) => state.startup);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('');
  const [stage, setStage] = useState<'IDEA' | 'PRE_SEED' | 'SEED' | 'EARLY_STAGE' | 'GROWTH'>('IDEA');
  const [website, setWebsite] = useState('');
  const [teamSize, setTeamSize] = useState(1);

  const [errors, setErrors] = useState<{ name?: string; website?: string; teamSize?: string }>({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (currentStartup) {
      setName(currentStartup.name);
      setTagline(currentStartup.tagline || '');
      setDescription(currentStartup.description || '');
      setIndustry(currentStartup.industry || '');
      setStage(currentStartup.stage);
      setWebsite(currentStartup.website || '');
      setTeamSize(currentStartup.teamSize || 1);
      setErrors({});
      dispatch(clearStartupError());
    }
  }, [currentStartup, dispatch]);

  const handleBlur = (field: 'name' | 'website' | 'teamSize') => {
    let check = { isValid: true, message: '' };

    if (field === 'name') {
      check = validateStartupName(name);
    } else if (field === 'website') {
      check = validateWebsite(website);
    } else if (field === 'teamSize') {
      check = validateTeamSize(teamSize);
    }

    setErrors((prev) => ({ ...prev, [field]: check.isValid ? undefined : check.message }));
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);

    const nameCheck = validateStartupName(name);
    const websiteCheck = validateWebsite(website);
    const teamSizeCheck = validateTeamSize(teamSize);

    if (!nameCheck.isValid || !websiteCheck.isValid || !teamSizeCheck.isValid) {
      setErrors({
        name: nameCheck.message,
        website: websiteCheck.message,
        teamSize: teamSizeCheck.message,
      });
      return;
    }

    if (!currentStartup) return;

    dispatch(
      updateStartupDetails({
        id: currentStartup._id,
        startupData: { name, tagline, description, industry, stage, website, teamSize },
      })
    ).then((action) => {
      if (updateStartupDetails.fulfilled.match(action)) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    });
  };

  const handleDelete = () => {
    if (!currentStartup) return;
    dispatch(deleteExistingStartup(currentStartup._id));
  };

  const isOwner = role === 'OWNER';

  if (!currentStartup) {
    return (
      <div className="bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center transition-colors">
        <Building className="h-12 w-12 text-slate-350 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No startup selected</h3>
        <p className="text-sm text-slate-500 mt-1">Please select or create a startup workspace from the sidebar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Startup Workspace Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Configure identity and operational settings for your startup workspace.</p>
      </div>

      <div className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden transition-colors">
        <div className="border-b border-slate-100 dark:border-zinc-800 p-6 flex justify-between items-center bg-slate-50 dark:bg-black">
          <div className="flex items-center space-x-2">
            <Building className="h-5 w-5 text-slate-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white font-bold">General Information</h2>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
            Role: {role}
          </span>
        </div>

        <form onSubmit={handleUpdate} className="p-6 space-y-6">
          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/30 border-l-4 border-rose-500 p-3 rounded text-rose-700 dark:text-rose-400 text-xs font-semibold">
              ✗ {error}
            </div>
          )}

          {saveSuccess && (
            <div className="bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-emerald-500 p-3 rounded text-emerald-700 dark:text-emerald-450 text-xs font-semibold">
              ✓ Startup settings updated successfully.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="Startup Name *"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => handleBlur('name')}
              error={errors.name}
            />

            <FormInput
              label="One-line Tagline"
              maxLength={100}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
            <div className="text-[10px] text-slate-400 text-right mt-1">
              {description.length}/500 chars
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="Industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                Startup Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="IDEA">Idea Stage</option>
                <option value="PRE_SEED">Pre-Seed</option>
                <option value="SEED">Seed Stage</option>
                <option value="EARLY_STAGE">Early Stage</option>
                <option value="GROWTH">Growth Stage</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="Website URL"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              onBlur={() => handleBlur('website')}
              error={errors.website}
            />

            <FormInput
              label="Team Size"
              type="number"
              min={1}
              value={teamSize}
              onChange={(e) => setTeamSize(parseInt(e.target.value) || 0)}
              onBlur={() => handleBlur('teamSize')}
              error={errors.teamSize}
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-zinc-800">
            <Button type="submit" isLoading={isLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-black border border-rose-200 dark:border-rose-950/40 rounded-xl shadow-xs overflow-hidden transition-colors">
        <div className="border-b border-rose-100 dark:border-rose-950/30 p-6 bg-rose-50 dark:bg-rose-950/20 flex items-center space-x-2">
          <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
          <h2 className="text-base font-semibold text-rose-900 dark:text-rose-450 font-bold">Danger Zone</h2>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-650 dark:text-slate-350">
            Deleting this startup will permanently erase all linked ideas, execution tasks, and milestone records.
            This action is irreversible.
          </p>

          {!isOwner ? (
            <div className="bg-slate-50 dark:bg-black text-slate-500 dark:text-slate-400 p-3 rounded-lg text-xs font-semibold">
              Only the startup owner role can delete this workspace.
            </div>
          ) : !showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center space-x-2 px-4 py-2.5 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 font-semibold rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition text-sm focus:outline-hidden"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Workspace</span>
            </button>
          ) : (
            <div className="bg-rose-50 dark:bg-rose-950/20 p-4 border border-rose-200 dark:border-rose-900 rounded-lg space-y-3">
              <p className="text-xs font-bold text-rose-800 dark:text-rose-400">
                Are you absolutely sure? All data inside this workspace will be deleted forever.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg text-xs transition disabled:opacity-50"
                >
                  Yes, Delete Workspace
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 border border-slate-300 dark:border-zinc-800 text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-900 font-semibold rounded-lg text-xs transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default StartupSettingsPage;
