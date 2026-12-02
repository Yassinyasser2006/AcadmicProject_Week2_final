import ProfilePicture from '../ProfilePicture';

function StudentInfo({ student, onUploadPicture }) {
  return (
    <section className="card">
      <ProfilePicture
        picture={student.profilePicture}
        onUpload={onUploadPicture}
        inputId="picture-upload"
      />

      <h2>{student.name}</h2>

      <ul>
        <li>Role: {student.role}</li>
        <li>ID: {student.id}</li>
        <li>Department: {student.department}</li>
        <li>Email: {student.email}</li>
        <li>Assigned Advisor: {student.assignedAdvisor}</li>
      </ul>
    </section>
  );
}

export default StudentInfo;
