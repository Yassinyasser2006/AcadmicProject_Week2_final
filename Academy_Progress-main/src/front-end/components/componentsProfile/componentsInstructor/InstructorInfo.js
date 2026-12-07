import EditableProfileCard from '../EditableProfileCard';

function InstructorInfo({ instructor, onUploadPicture, onSave }) {
  return (
    <EditableProfileCard
      person={instructor}
      onUploadPicture={onUploadPicture}
      inputId="picture-upload"
      onSave={onSave}
    />
  );
}

export default InstructorInfo;
