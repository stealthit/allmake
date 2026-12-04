// Native dialog supplies focus trapping, Escape handling and an inert background.
export function createSolutionDialog({dialog, validKeys, render, setPageLock, onClose}) {
  let invoker = null;
  const allowed = new Set(validKeys);
  dialog.addEventListener('close', () => {
    setPageLock(false);
    onClose();
    if (invoker?.isConnected) invoker.focus({preventScroll:true});
    invoker = null;
  });
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  return {
    open(key, trigger) {
      if (!allowed.has(key)) return false;
      if (!dialog.open) {
        invoker = trigger;
        dialog.showModal();
        setPageLock(true);
      }
      render(key, true);
      dialog.scrollTop = 0;
      return true;
    },
    close,
  };
}
