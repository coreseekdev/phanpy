import { useState } from 'preact/hooks';

import states from '../utils/states';

interface ShortcutFormState {
  shortcut?: any;
  shortcutIndex?: number;
}

export function useShortcutForm() {
  const [showForm, setShowForm] = useState<ShortcutFormState | false>(false);

  const openAddForm = () => setShowForm(true);
  const openEditForm = (shortcut: any, index: number) =>
    setShowForm({ shortcut, shortcutIndex: index });
  const closeForm = () => setShowForm(false);

  const handleSubmit = ({ result, mode }: { result: any; mode: string }) => {
    console.log('onSubmit', result);
    if (mode === 'edit' && typeof showForm === 'object' && showForm.shortcutIndex !== undefined) {
      states.shortcuts[showForm.shortcutIndex] = result;
    } else {
      states.shortcuts.push(result);
    }
  };

  return {
    showForm,
    openAddForm,
    openEditForm,
    closeForm,
    handleSubmit,
  };
}
