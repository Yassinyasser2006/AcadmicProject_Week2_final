import ProfilePicture from '../ProfilePicture';

function InstructorInfo({ instructor, onUploadPicture }) {
  return (
    <section className="card">
      <ProfilePicture
        picture={instructor.profilePicture}
        onUpload={onUploadPicture}
        inputId="picture-upload"
      />

      <h2>{instructor.name}</h2>

      <ul>
        <li>Role: {instructor.role}</li>
        <li>ID: {instructor.id}</li>
        <li>Department: {instructor.department}</li>
        <li>Email: {instructor.email}</li>
      </ul>
    </section>
  );
}

export default InstructorInfo;
