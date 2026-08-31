import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { createNewStartup } from '../../features/startupSlice';
import { validateStartupName, validateWebsite, validateTeamSize } from '../../utils/validation';
import { FormInput } from '../ui/FormInput';
import { Button } from '../ui/Button';
import { Sparkles, Rocket } from 'lucide-react';

export const CreateStartupWizard: React.FC = () => {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('');
  const [stage, setStage] = useState<'IDEA' | 'PRE_SEED' | 'SEED' | 'EARLY_STAGE' | 'GROWTH'>('IDEA');
  const [website, setWebsite] = useState('');
  const [teamSize, setTeamSize] = useState(1);

  const [errors, setErrors] = useState<{ name?: string; website?: string; teamSize?: string }>({});

  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.startup);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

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

    dispatch(
      createNewStartup({
        name,
        tagline: tagline.substring(0, 100),
        description: description.substring(0, 500),
        industry,
        stage,
        website,
        teamSize,
      })
    );
  };

  return (
    <div className="max-w-xl w-full mx-auto my-8 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl shadow-md overflow-hidden transition-all duration-300">
      {/* Premium Header Banner */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 dark:from-black dark:via-zinc-950 dark:to-zinc-900 px-8 py-8 text-white relative border-b border-indigo-950/20">
        <div className="absolute top-4 right-6 text-indigo-400/10 pointer-events-none">
          <Rocket className="h-28 w-28 rotate-12" />
        </div>
        <div className="flex items-center space-x-2">
          <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
          <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">New Workspace</span>
        </div>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">Create your Startup Workspace</h2>
        <p className="mt-1.5 text-slate-300 text-xs leading-relaxed max-w-md">
          Set up a centralized dashboard to track your startup validation, execution roadmap, and health score.
        </p>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="bg-rose-50/80 dark:bg-rose-950/20 border-l-4 border-rose-500 p-4 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold border border-rose-100 dark:border-rose-950">
            ✗ {error}
          </div>
        )}

        <FormInput
          label="Startup Name *"
          required
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => handleBlur('name')}
          error={errors.name}
          placeholder="e.g. Acme Corp"
          className="rounded-xl"
        />

        <FormInput
          label="One-line Tagline"
          maxLength={100}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="e.g. Next-generation collaboration platform for remote teams"
          className="rounded-xl"
        />

        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Describe what your startup does, who you serve, and your core value proposition..."
            className="mt-1 block w-full px-4 py-3 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-505 text-xs leading-relaxed resize-none transition-all"
          />
          <div className="text-[10px] text-slate-400 dark:text-slate-500 text-right font-medium">
            {description.length}/500 chars
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. SaaS, FinTech, EdTech"
            className="rounded-xl"
          />

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider">
              Startup Stage
            </label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as any)}
              className="mt-1 block w-full px-3.5 py-3 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-505 text-xs transition-all cursor-pointer"
            >
              <option value="IDEA">Idea Stage</option>
              <option value="PRE_SEED">Pre-Seed Stage</option>
              <option value="SEED">Seed Stage</option>
              <option value="EARLY_STAGE">Early Stage</option>
              <option value="GROWTH">Growth Stage</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Website URL"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            onBlur={() => handleBlur('website')}
            error={errors.website}
            placeholder="https://example.com"
            className="rounded-xl"
          />

          <FormInput
            label="Initial Team Size"
            type="number"
            min={1}
            value={teamSize}
            onChange={(e) => setTeamSize(parseInt(e.target.value) || 0)}
            onBlur={() => handleBlur('teamSize')}
            error={errors.teamSize}
            className="rounded-xl"
          />
        </div>

        <div className="pt-4">
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full rounded-full py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-105 font-bold tracking-wide transition shadow-sm text-sm"
          >
            Create Workspace
          </Button>
        </div>
      </form>
    </div>
  );
};
export default CreateStartupWizard;
