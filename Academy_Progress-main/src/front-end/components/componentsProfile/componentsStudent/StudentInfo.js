import EditableProfileCard from '../EditableProfileCard';

function StudentInfo({ student, onUploadPicture, onSave }) {
  return (
    <EditableProfileCard
      person={student}
      onUploadPicture={onUploadPicture}
      inputId="picture-upload"
      onSave={onSave}
      extraFields={[
        { label: 'Assigned Advisor', value: student.assignedAdvisor },
      ]}
    />
  );
}

export default StudentInfo;
