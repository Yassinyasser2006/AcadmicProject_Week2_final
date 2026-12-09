import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import ThisStudentTable from '../components/componentsProfile/componentsAdvisor/ThisStudentTable';
import StudentInfo from '../components/componentsProfile/componentsStudent/StudentInfo';
import AcademicProgress from '../components/componentsProfile/componentsStudent/AcademicProgress';
import AdvisingSessionReview from '../components/componentsProfile/componentsStudent/AdvisingSessionReview';
import InstructorInfo from '../components/componentsProfile/componentsInstructor/InstructorInfo';
import SelectCourses from '../components/componentsProfile/SelectCourses';
import AdvisorInfo from '../components/componentsProfile/componentsAdvisor/AdvisorInfo';
import SelectStudents from '../components/componentsProfile/componentsAdvisor/SelectStudents';
import AddStudents from '../components/componentsProfile/componentsAdvisor/AddStudents';
import AtRiskAlerts from '../components/componentsProfile/componentsAdvisor/AtRiskAlerts';
import ReviewPlan from '../components/componentsProfile/componentsAdvisor/ReviewPlan';
import SelectedStudents from '../components/componentsProfile/componentsAdvisor/SelectedStudents';
import SelectedCourses from '../components/componentsProfile/componentsInstructor/SelectedCourses';
import CourseTable from '../components/componentsProfile/componentsInstructor/CourseTable';
import {
  fetchUserById,
  addCourseToCart,
  removeCourseFromCart,
} from '../components/componentsCourses/cartApi';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartError, setCartError] = useState('');
  const [cartSuccess, setCartSuccess] = useState('');
  const [updatingCourseCode, setUpdatingCourseCode] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCourse, setActiveCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [draftStudents, setDraftStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isStudentSelectionFinalized, setIsStudentSelectionFinalized] = useState(false);
  const [reviewPlan, setReviewPlan] = useState([]);
  const [planFinalized, setPlanFinalized] = useState(false);
  const [alerts, setAlerts] = useState(null);
  const [alertsError, setAlertsError] = useState('');

  useEffect(() => {
    document.title = 'Profile - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    let parsedUser;
    try {
      parsedUser = JSON.parse(savedUser);
    } catch {
      localStorage.removeItem('currentUser');
      navigate('/login');
      return;
    }

    if (!parsedUser?._id) {
      navigate('/login');
      return;
    }

    fetchUserById(parsedUser._id)
      .then((data) => {
        setUser({
          _id: data._id,
          profilePicture: data.profilePicture || null,
          name: data.fullName,
          role: data.role,
          id: data.universityId,
          department: data.department || 'N/A',
          email: data.email,
          assignedAdvisor: data.assignedAdvisor,
          courses: data.courses || [],
        });
        setSelectedCourses(data.selectedCourses || []);
        setCart(data.cart || []);
        setDraftStudents(data.selectedStudents || []);
        setIsStudentSelectionFinalized(data.studentSelectionFinalized || false);
        setReviewPlan(data.reviewPlan || []);
        setPlanFinalized(data.reviewPlanFinalized || false);
      })
      .catch((error) => {
        setUser({
          _id: parsedUser._id,
          profilePicture: null,
          name: parsedUser.fullName,
          role: parsedUser.role,
          id: parsedUser.universityId,
          department: parsedUser.department || 'N/A',
          email: parsedUser.email,
          assignedAdvisor: parsedUser.assignedAdvisor,
          courses: parsedUser.courses || [],
        });
        setSelectedCourses(parsedUser.selectedCourses || []);
        setCart([]);
        setCartError(
          error.message || 'Could not load your cart from the server.'
        );
      });

    fetch('https://acadmic-project-week2-final.vercel.app/api/courses')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load courses.');
        return res.json();
      })
      .then((data) => setCatalog(data))
      .catch(() => setCatalog([]));
  }, [navigate]);

  useEffect(() => {
    if (!user || user.role !== 'Advisor') return;

    fetch('https://acadmic-project-week2-final.vercel.app/api/users')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch students.');
        return res.json();
      })
      .then((data) => {
        const allStudents = data.filter(
          (student) => student.role === 'Student'
        );

        setStudents(allStudents);
      })
      .catch((error) => {
        console.error('Error fetching students:', error);
      });
  }, [user]);

  function loadAlerts(advisorId) {
    setAlertsError('');

    fetch(`https://acadmic-project-week2-final.vercel.app/api/users/${advisorId}/at-risk-alerts`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setAlerts(data.alerts || []))
      .catch(() => setAlertsError('Could not load the at-risk alerts.'));
  }

  useEffect(() => {
    if (!user || user.role !== 'Advisor' || !isStudentSelectionFinalized) return;
    loadAlerts(user._id);
  }, [user, isStudentSelectionFinalized]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleUploadPicture(picture) {
    const response = await fetch(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/picture`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ picture }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not upload the picture.');
    }

    setUser((previousUser) => ({
      ...previousUser,
      profilePicture: picture,
    }));
  }

  async function handleRemovePicture() {
    const response = await fetch(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/picture`,
      { method: 'DELETE' }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not remove the picture.');
    }

    setUser((previousUser) => ({
      ...previousUser,
      profilePicture: null,
    }));
  }

  async function handleSaveProfile({ name, email, department }) {
    const response = await fetch(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/profile`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName: name, email, department }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not save your profile.');
    }

    const previousName = user.name;

    setUser((previousUser) => ({
      ...previousUser,
      name: data.fullName,
      email: data.email,
      department: data.department || 'N/A',
    }));

    if (previousName !== data.fullName) {
      setStudents((previous) =>
        previous.map((student) =>
          student.assignedAdvisor === previousName
            ? { ...student, assignedAdvisor: data.fullName }
            : student
        )
      );

      setSelectedStudent((previous) =>
        previous?.assignedAdvisor === previousName
          ? { ...previous, assignedAdvisor: data.fullName }
          : previous
      );
    }

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return;

    try {
      const parsedUser = JSON.parse(savedUser);
      localStorage.setItem(
        'currentUser',
        JSON.stringify({
          ...parsedUser,
          fullName: data.fullName,
          email: data.email,
          department: data.department || '',
        })
      );
    } catch {
      /* ignore */
    }
  }

  async function handleToggleCourse(courseCode) {
    setCartError('');
    setCartSuccess('');
    setUpdatingCourseCode(courseCode);

    try {
      const isInCart = cart.includes(courseCode);
      const updatedCart = isInCart
        ? await removeCourseFromCart(user._id, courseCode)
        : await addCourseToCart(user._id, courseCode);

      setCart(updatedCart);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setUpdatingCourseCode(null);
    }
  }

  function handleToggleStudent(studentId) {
    if (isStudentSelectionFinalized) return;

    setDraftStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  async function handleFinalizeSelection() {
    try {
      const url = `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/student-selection`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedStudents: draftStudents,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Student selection failed.');
      }

      setIsStudentSelectionFinalized(data.studentSelectionFinalized);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleRegister() {
    setCartError('');
    setCartSuccess('');
    setIsRegistering(true);

    try {
      const url = `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/registration`;

      const response = await fetch(url, {
        method: 'PATCH',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setSelectedCourses(data.selectedCourses);
      setCart(data.cart);
      setUser((previousUser) => ({
        ...previousUser,
        courses: data.courses,
      }));
      setCartSuccess(data.message || 'Registration completed successfully.');
    } catch (error) {
      setCartError(error.message);
    } finally {
      setIsRegistering(false);
    }
  }

  async function handleDeleteCourse(courseCode) {
    try {
      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/courses/${encodeURIComponent(courseCode)}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete course.');
      }

      setUser((previousUser) => ({
        ...previousUser,
        courses: previousUser.courses.filter(
          (course) => course.course !== courseCode
        ),
      }));

      setSelectedCourses((previousCourses) =>
        previousCourses.filter((code) => code !== courseCode)
      );

      if (activeCourse === courseCode) {
        setActiveCourse(null);
      }
    } catch (error) {
      alert(error.message);
      throw error;
    }
  }

  async function callPlan(url, options) {
    try {
      const response = await fetch(url, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update the review plan.');
      }

      setReviewPlan(data.reviewPlan || []);
      setPlanFinalized(Boolean(data.reviewPlanFinalized));
    } catch (error) {
      alert(error.message);
    }
  }

  function handleTogglePlan(student, courseCode, inPlan) {
    const base = `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/review-plan`;

    if (inPlan) {
      return callPlan(
        `${base}/${encodeURIComponent(student._id)}/${encodeURIComponent(courseCode)}`,
        { method: 'DELETE' }
      );
    }

    return callPlan(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: student._id, courseCode }),
    });
  }

  function handleRemoveFromPlan(studentId, courseCode) {
    return callPlan(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/review-plan/${encodeURIComponent(studentId)}/${encodeURIComponent(courseCode)}`,
      { method: 'DELETE' }
    );
  }

  function handleFinalizePlan() {
    return callPlan(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/review-plan/finalize`,
      { method: 'PATCH' }
    );
  }

  function handleReopenPlan() {
    return callPlan(
      `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/review-plan/reopen`,
      { method: 'PATCH' }
    );
  }

  function handlePlanUpdated(studentId, courseCode, planValue) {
    setStudents((previous) =>
      previous.map((student) =>
        student._id === studentId
          ? {
              ...student,
              courses: (student.courses || []).map((course) =>
                course.course === courseCode
                  ? { ...course, plan: planValue }
                  : course
              ),
            }
          : student
      )
    );

    setSelectedStudent((previous) =>
      previous?._id === studentId
        ? {
            ...previous,
            courses: (previous.courses || []).map((course) =>
              course.course === courseCode
                ? { ...course, plan: planValue }
                : course
            ),
          }
        : previous
    );
  }

  async function handleAddStudent(studentId) {
    try {
      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/students`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not add the student.');
      }

      setDraftStudents(data.selectedStudents);
      setStudents((previous) =>
        previous.map((student) =>
          student._id === studentId
            ? { ...student, assignedAdvisor: user.name }
            : student
        )
      );
      loadAlerts(user._id);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleRemoveStudent(student) {
    const confirmed = window.confirm(
      `Remove ${student.fullName} from your students? Their academic records are not deleted.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/users/${user._id}/students/${encodeURIComponent(student._id)}`,
        { method: 'DELETE' }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not remove the student.');
      }

      setDraftStudents(data.selectedStudents);
      setReviewPlan(data.reviewPlan || []);
      setStudents((previous) =>
        previous.map((item) =>
          item._id === student._id
            ? { ...item, assignedAdvisor: 'Not assigned' }
            : item
        )
      );
      setSelectedStudent((current) =>
        current?._id === student._id ? null : current
      );
      loadAlerts(user._id);
    } catch (error) {
      alert(error.message);
    }
  }

  if (!user) return null;

  const availableCourses = catalog.filter(
    (course) => !selectedCourses.includes(course.code)
  );

  return (
    <>
      <Navbar variant="authenticated" onSignOut={handleSignOut} />

      {user.role === 'Student' && (
        <>
          <StudentInfo
            student={user}
            onUploadPicture={handleUploadPicture}
            onRemovePicture={handleRemovePicture}
            onSave={handleSaveProfile}
          />

          <AcademicProgress
            courses={user.courses}
            selectedCourses={selectedCourses}
            catalog={catalog}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onDeleteCourse={handleDeleteCourse}
          />

          <SelectCourses
            courses={availableCourses}
            catalog={catalog}
            cart={cart}
            onToggleCourse={handleToggleCourse}
            onRegister={handleRegister}
            errorMessage={cartError}
            successMessage={cartSuccess}
            updatingCourseCode={updatingCourseCode}
            isRegistering={isRegistering}
          />

          <AdvisingSessionReview studentId={user._id} />
        </>
      )}

      {user.role === 'Instructor' && (
        <>
          <InstructorInfo
            instructor={user}
            onUploadPicture={handleUploadPicture}
            onRemovePicture={handleRemovePicture}
            onSave={handleSaveProfile}
          />

          <div className="instructor-actions">
            <Link to="/courses/new" className="primary-link">
              + Add a New Course
            </Link>
          </div>

          <SelectedCourses
            selectedCourses={selectedCourses}
            catalog={catalog}
            activeCourse={activeCourse}
            onSelectCourse={setActiveCourse}
            onDeleteCourse={handleDeleteCourse}
          />

          <SelectCourses
            courses={availableCourses}
            catalog={catalog}
            cart={cart}
            onToggleCourse={handleToggleCourse}
            onRegister={handleRegister}
            errorMessage={cartError}
            successMessage={cartSuccess}
            updatingCourseCode={updatingCourseCode}
            isRegistering={isRegistering}
          />

          {activeCourse && (
            <CourseTable
              courseCode={activeCourse}
              catalogCourse={catalog.find(
                (course) => course.code === activeCourse
              )}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
        </>
      )}

      {user.role === 'Advisor' && (
        <>
          <AdvisorInfo
            advisor={user}
            onUploadPicture={handleUploadPicture}
            onRemovePicture={handleRemovePicture}
            onSave={handleSaveProfile}
          />

          {!isStudentSelectionFinalized ? (
            <SelectStudents
              students={students.filter(
                (student) =>
                  !student.assignedAdvisor ||
                  student.assignedAdvisor === 'Not assigned' ||
                  student.assignedAdvisor === user.name
              )}
              draftStudents={draftStudents}
              onToggleStudent={handleToggleStudent}
              onFinalizeSelection={handleFinalizeSelection}
            />
          ) : (
            <>
              <AtRiskAlerts
                alerts={alerts}
                reviewPlan={reviewPlan}
                planFinalized={planFinalized}
                onTogglePlan={handleTogglePlan}
                onRefresh={() => loadAlerts(user._id)}
                errorMessage={alertsError}
              />

              <SelectedStudents
                students={students.filter((student) =>
                  draftStudents.includes(student._id)
                )}
                selectedStudent={selectedStudent}
                onSelectStudent={setSelectedStudent}
                onRemoveStudent={handleRemoveStudent}
              />

              <AddStudents
                students={students.filter(
                  (student) =>
                    !draftStudents.includes(student._id) &&
                    (!student.assignedAdvisor ||
                      student.assignedAdvisor === 'Not assigned')
                )}
                onAddStudent={handleAddStudent}
              />

              {selectedStudent && (
                <ThisStudentTable
                  student={selectedStudent}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  reviewPlan={reviewPlan}
                  planFinalized={planFinalized}
                  onTogglePlan={handleTogglePlan}
                />
              )}

              <ReviewPlan
                plan={reviewPlan}
                students={students}
                finalized={planFinalized}
                onRemove={handleRemoveFromPlan}
                onFinalize={handleFinalizePlan}
                onReopen={handleReopenPlan}
                onPlanUpdated={handlePlanUpdated}
              />
            </>
          )}
        </>
      )}
    </>
  );
}

export default Profile;
