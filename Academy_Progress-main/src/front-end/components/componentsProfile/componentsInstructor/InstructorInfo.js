import EditableProfileCard from '../EditableProfileCard';

function InstructorInfo({
  instructor,
  onUploadPicture,
  onRemovePicture,
  onSave,
}) {
  return (
    <EditableProfileCard
      person={instructor}
      onUploadPicture={onUploadPicture}
      onRemovePicture={onRemovePicture}
      inputId="picture-upload"
      onSave={onSave}
    />
  );
}

export default InstructorInfo;
