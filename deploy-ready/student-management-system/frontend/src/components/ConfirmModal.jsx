function ConfirmModal({ text, onYes, onNo }) {
  return (
    <div className="overlay">
      <div className="modal">
        <h3>Confirm Delete</h3>
        <p>{text}</p>
        <div className="modal-actions">
          <button className="btn light" onClick={onNo}>Cancel</button>
          <button className="btn danger" onClick={onYes}>Delete</button>
        </div>
      </div>
    </div>
  );
}
export default ConfirmModal;
