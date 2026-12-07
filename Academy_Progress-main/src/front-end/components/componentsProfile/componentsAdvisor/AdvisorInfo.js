import EditableProfileCard from '../EditableProfileCard';

function AdvisorInfo({ advisor, onUploadPicture, onSave }) {
  return (
    <EditableProfileCard
      person={advisor}
      onUploadPicture={onUploadPicture}
      inputId="picture-upload"
      onSave={onSave}
    />
  );
}

export default AdvisorInfo;
