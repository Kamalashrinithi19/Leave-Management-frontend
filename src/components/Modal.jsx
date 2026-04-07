function Modal({ isOpen, title, children, onClose, onConfirm, confirmText = 'Confirm', tone = 'danger' }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-card__header">
          <h3 className="modal-card__title">{title}</h3>
          <button type="button" className="button button--ghost" onClick={onClose}>Close</button>
        </div>
        <div className="modal-card__body">{children}</div>
        <div className="modal-card__actions">
          <button type="button" className="button button--ghost" onClick={onClose}>Cancel</button>
          <button type="button" className={`button ${tone === 'primary' ? 'button--primary' : 'button--danger'}`} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}

export default Modal;
