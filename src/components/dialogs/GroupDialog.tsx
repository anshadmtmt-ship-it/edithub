import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../ui/Modal';
import { useDashboard } from '../../contexts/DashboardContext';
import { AVAILABLE_ICONS, IconRenderer } from '../ui/IconRenderer';
import { colorMap } from '../../utils/colors';

const groupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(35, 'Name is too long'),
  icon: z.string().min(1, 'Please select an icon'),
  color: z.enum(['yellow', 'purple', 'pink', 'green', 'blue', 'orange'] as const),
});

type GroupFormValues = z.infer<typeof groupSchema>;

export const GroupDialog: React.FC = () => {
  const {
    isAddGroupOpen,
    isEditGroupOpen,
    groupToEdit,
    closeAddGroup,
    closeEditGroup,
    addGroup,
    updateGroup,
  } = useDashboard();

  const isOpen = isAddGroupOpen || isEditGroupOpen;
  const isEditing = isEditGroupOpen && groupToEdit !== null;
  const onClose = isEditing ? closeEditGroup : closeAddGroup;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: '',
      icon: 'Folder',
      color: 'yellow',
    },
  });

  // Reset form when dialog opens/changes
  React.useEffect(() => {
    if (isOpen) {
      if (isEditing && groupToEdit) {
        reset({
          name: groupToEdit.name,
          icon: groupToEdit.icon,
          color: groupToEdit.color,
        });
      } else {
        reset({
          name: '',
          icon: 'Folder',
          color: 'yellow',
        });
      }
    }
  }, [isOpen, isEditing, groupToEdit, reset]);

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  const onSubmit = async (values: GroupFormValues) => {
    try {
      if (isEditing && groupToEdit) {
        await updateGroup(groupToEdit.id, values);
      } else {
        await addGroup(values);
      }
      onClose();
    } catch (e) {
      console.error(e);
    }
  };

  const colors = ['yellow', 'purple', 'pink', 'green', 'blue', 'orange'] as const;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Category' : 'Create New Category'}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Name input */}
        <div className="space-y-2">
          <label htmlFor="group-name" className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Category Name
          </label>
          <input
            id="group-name"
            type="text"
            placeholder="e.g. Graphic Tools, Work, Personal"
            {...register('name')}
            className={`w-full px-4 py-3 rounded-xl bg-input-theme-bg border text-sm text-text-theme-primary placeholder-text-theme-muted focus:outline-none focus:ring-1 focus:ring-[#FFD21F] focus:border-[#FFD21F] transition-all ${
              errors.name ? 'border-red-500/50' : 'border-border-theme'
            }`}
          />
          {errors.name && (
            <p className="text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Color picker */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Accent Color
          </label>
          <div className="flex gap-3">
            {colors.map((c) => {
              const isSelected = selectedColor === c;
              
              // Map display colors
              let bgHex = '#FFD21F';
              if (c === 'purple') bgHex = '#A855F7';
              if (c === 'pink') bgHex = '#EC4899';
              if (c === 'green') bgHex = '#10B981';
              if (c === 'blue') bgHex = '#3B82F6';
              if (c === 'orange') bgHex = '#F59E0B';

              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c)}
                  className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center hover:scale-110 active:scale-95 ${
                    isSelected ? 'border-text-theme-primary' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: bgHex }}
                  title={c}
                />
              );
            })}
          </div>
        </div>

        {/* Icon selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-text-theme-secondary">
            Select Icon
          </label>
          <div className="grid grid-cols-5 gap-3 p-3 rounded-xl bg-bg-secondary border border-border-theme max-h-48 overflow-y-auto">
            {AVAILABLE_ICONS.map((ico) => {
              const isSelected = selectedIcon === ico;
              const mappedColor = colorMap[selectedColor];

              return (
                <button
                  key={ico}
                  type="button"
                  onClick={() => setValue('icon', ico)}
                  className={`p-2.5 rounded-lg border text-text-theme-secondary transition-all flex items-center justify-center hover:bg-btn-sec-hover-bg active:scale-95 ${
                    isSelected
                      ? `border-text-theme-primary bg-btn-sec-hover-bg ${mappedColor.text}`
                      : 'border-transparent'
                  }`}
                >
                  <IconRenderer name={ico} className="w-5 h-5" />
                </button>
              );
            })}
          </div>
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
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Category'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
