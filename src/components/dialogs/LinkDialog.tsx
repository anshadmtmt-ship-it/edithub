import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../ui/Modal';
import { useDashboard } from '../../contexts/DashboardContext';

const linkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(50, 'Title is too long'),
  url: z.string().min(1, 'URL is required').refine((val) => {
    // Add protocol if missing to validate
    let testVal = val.trim();
    if (!/^https?:\/\//i.test(testVal)) {
      testVal = 'https://' + testVal;
    }
    try {
      new URL(testVal);
      return true;
    } catch {
      return false;
    }
  }, 'Please enter a valid website address'),
  groupId: z.string().min(1, 'Please select a category'),
  favorite: z.boolean(),
});

type LinkFormValues = z.infer<typeof linkSchema>;

export const LinkDialog: React.FC = () => {
  const {
    isAddLinkOpen,
    isEditLinkOpen,
    linkToEdit,
    activeGroupId,
    groups,
    closeAddLink,
    closeEditLink,
    addLink,
    updateLink,
  } = useDashboard();

  const isOpen = isAddLinkOpen || isEditLinkOpen;
  const isEditing = isEditLinkOpen && linkToEdit !== null;
  const onClose = isEditing ? closeEditLink : closeAddLink;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LinkFormValues>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      title: '',
      url: '',
      groupId: activeGroupId || '',
      favorite: false,
    },
  });

  // Reset form with appropriate initial values
  React.useEffect(() => {
    if (isOpen) {
      if (isEditing && linkToEdit) {
        reset({
          title: linkToEdit.title,
          url: linkToEdit.url,
          groupId: linkToEdit.groupId,
          favorite: linkToEdit.favorite,
        });
      } else {
        reset({
          title: '',
          url: '',
          groupId: activeGroupId || (groups[0]?.id || ''),
          favorite: false,
        });
      }
    }
  }, [isOpen, isEditing, linkToEdit, activeGroupId, groups, reset]);

  const onSubmit = async (values: LinkFormValues) => {
    try {
      // Clean up URL to include https:// if missing
      let cleanUrl = values.url.trim();
      if (!/^https?:\/\//i.test(cleanUrl)) {
        cleanUrl = 'https://' + cleanUrl;
      }
      
      const payload = {
        title: values.title.trim(),
        url: cleanUrl,
        groupId: values.groupId,
        favorite: values.favorite,
      };

      if (isEditing && linkToEdit) {
        await updateLink(linkToEdit.id, payload);
      } else {
        await addLink(payload);
      }
      onClose();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Tool Link' : 'Add New Tool Link'}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name/Title Input */}
        <div className="space-y-2">
          <label htmlFor="link-title" className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Tool Name
          </label>
          <input
            id="link-title"
            type="text"
            placeholder="e.g. Photoshop Express, Figma, Remove.bg"
            {...register('title')}
            className={`w-full px-4 py-3 rounded-xl bg-input-theme-bg border text-sm text-text-theme-primary placeholder-text-theme-muted focus:outline-none focus:ring-1 focus:ring-[#FFD21F] focus:border-[#FFD21F] transition-all ${
              errors.title ? 'border-red-500/50' : 'border-border-theme'
            }`}
          />
          {errors.title && (
            <p className="text-xs text-red-500">{errors.title.message}</p>
          )}
        </div>

        {/* URL Input */}
        <div className="space-y-2">
          <label htmlFor="link-url" className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Website URL
          </label>
          <input
            id="link-url"
            type="text"
            placeholder="e.g. www.photoshop.com, figma.com"
            {...register('url')}
            className={`w-full px-4 py-3 rounded-xl bg-input-theme-bg border text-sm text-text-theme-primary placeholder-text-theme-muted focus:outline-none focus:ring-1 focus:ring-[#FFD21F] focus:border-[#FFD21F] transition-all ${
              errors.url ? 'border-red-500/50' : 'border-border-theme'
            }`}
          />
          {errors.url && (
            <p className="text-xs text-red-500">{errors.url.message}</p>
          )}
        </div>

        {/* Group Selection */}
        <div className="space-y-2">
          <label htmlFor="link-group" className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Category
          </label>
          <select
            id="link-group"
            {...register('groupId')}
            className="w-full px-4 py-3 rounded-xl bg-input-theme-bg border border-border-theme text-sm text-text-theme-primary focus:outline-none focus:ring-1 focus:ring-[#FFD21F] focus:border-[#FFD21F] transition-all appearance-none"
            style={{
              backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23a3a3a3' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 16px center',
              backgroundSize: '16px',
            }}
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id} className="bg-bg-secondary text-text-theme-primary">
                {g.name}
              </option>
            ))}
          </select>
          {errors.groupId && (
            <p className="text-xs text-red-500">{errors.groupId.message}</p>
          )}
        </div>

        {/* Favorite Switch */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-border-theme bg-bg-secondary/30">
          <div className="space-y-0.5">
            <span className="text-sm font-medium text-text-theme-primary">Add to Favorites</span>
            <p className="text-xs text-text-theme-muted">Show this tool in the Quick Access dashboard header.</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              {...register('favorite')}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-btn-sec-hover-bg rounded-full peer peer-focus:ring-1 peer-focus:ring-[#FFD21F]/20 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-text-theme-muted after:border-border-theme after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFD21F] peer-checked:after:bg-black peer-checked:after:border-transparent"></div>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-theme">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-border-theme hover:bg-btn-sec-hover-bg text-text-theme-secondary text-sm font-medium transition-all active:scale-95"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#FFD21F] text-black font-semibold text-sm hover:bg-[#FFD21F]/90 active:scale-95 transition-all shadow-lg shadow-[#FFD21F]/10 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Link'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
