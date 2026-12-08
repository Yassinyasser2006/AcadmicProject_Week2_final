import EditableProfileCard from '../EditableProfileCard';

function StudentInfo({ student, onUploadPicture, onRemovePicture, onSave }) {
  return (
    <EditableProfileCard
      person={student}
      onUploadPicture={onUploadPicture}
      onRemovePicture={onRemovePicture}
      inputId="picture-upload"
      onSave={onSave}
      extraFields={[
        { label: 'Assigned Advisor', value: student.assignedAdvisor },
      ]}
    />
  );
}

export default StudentInfo;
