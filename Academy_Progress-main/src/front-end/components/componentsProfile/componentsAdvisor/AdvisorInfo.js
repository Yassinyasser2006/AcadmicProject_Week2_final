import EditableProfileCard from '../EditableProfileCard';

function AdvisorInfo({ advisor, onUploadPicture, onRemovePicture, onSave }) {
  return (
    <EditableProfileCard
      person={advisor}
      onUploadPicture={onUploadPicture}
      onRemovePicture={onRemovePicture}
      inputId="picture-upload"
      onSave={onSave}
    />
  );
}

export default AdvisorInfo;
