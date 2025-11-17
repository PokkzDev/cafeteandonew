import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import LoginForm from '@/components/LoginForm/LoginForm';
import styles from './page.module.css';

export const metadata = {
  title: 'Iniciar Sesión - Cafeteando',
  description: 'Inicia sesión en tu cuenta de Cafeteando',
};

export default async function LoginPage() {
  const session = await auth();

  // Si ya está autenticado, redirigir al dashboard
  if (session) {
    redirect('/app');
  }

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <LoginForm />
      </div>
    </div>
  );
}

