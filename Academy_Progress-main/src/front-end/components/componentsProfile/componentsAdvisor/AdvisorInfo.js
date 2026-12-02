import ProfilePicture from '../ProfilePicture';

function AdvisorInfo({ advisor, onUploadPicture }) {
  return (
    <section className="card">
      <ProfilePicture
        picture={advisor.profilePicture}
        onUpload={onUploadPicture}
        inputId="picture-upload"
      />

      <h2>{advisor.name}</h2>

      <ul>
        <li>Role: {advisor.role}</li>
        <li>ID: {advisor.id}</li>
        <li>Department: {advisor.department}</li>
        <li>Email: {advisor.email}</li>
      </ul>
    </section>
  );
}

export default AdvisorInfo;
