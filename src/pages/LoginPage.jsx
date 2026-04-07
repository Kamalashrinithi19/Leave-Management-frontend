import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, isAuthenticated, user } = useAuth();
  const [errorMessage, setErrorMessage] = useState('');

  const credentialTiles = useMemo(
    () => [
      'Role-based dashboard access for Principal, HOD, Professor, and Student',
      'Professional approval workflows with clear leave status visibility',
      'Auto-generated institutional users with department-first hierarchy',
      'Responsive card layouts designed for clean daily operations'
    ],
    []
  );

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: 'principal@campus.edu',
      password: 'password123'
    }
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(`/dashboard/${user.role}?tab=overview`, { replace: true });
    }
  }, [isAuthenticated, navigate, user]);

  const onSubmit = async (values) => {
    setErrorMessage('');
    try {
      const redirect = await login(values);
      navigate(location.state?.from?.pathname || `${redirect}?tab=overview`, { replace: true });
    } catch (error) {
      setErrorMessage('Invalid email or password. Please use a valid institutional account.');
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-screen__panel">
        <section className="auth-brand">
          <p className="auth-brand__eyebrow">Institutional Portal</p>
          <h1 className="auth-brand__title">Leave management that feels calm, clear, and reliable.</h1>
          <p className="auth-brand__copy">A modern academic workflow for student requests, staff approvals, and department-led administration with structured visibility across every approval layer.</p>
          <div className="auth-brand__features">
            {credentialTiles.map((item) => (
              <div key={item} className="auth-brand__feature">{item}</div>
            ))}
          </div>
        </section>

        <section className="auth-form-card">
          <p className="auth-form-card__eyebrow">Sign In</p>
          <h2 className="auth-form-card__title">Access your workspace</h2>
          <p className="auth-form-card__copy">Use your institutional email and password. Default seeded demo accounts still use <strong>password123</strong>.</p>
          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
            <FormInput label="Email" name="email" placeholder="name@college.com" register={register} rules={{ required: 'Email is required' }} errors={errors} />
            <FormInput label="Password" name="password" type="password" placeholder="Enter your password" register={register} rules={{ required: 'Password is required' }} errors={errors} />
            {errorMessage ? <p className="auth-form__error">{errorMessage}</p> : null}
            <button type="submit" disabled={loading} className="button button--primary auth-form__submit">
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
