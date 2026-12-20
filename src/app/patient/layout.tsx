import { Outlet } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';

export default function PatientLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E9] text-[#252627]">
      <Navbar role="patient" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
