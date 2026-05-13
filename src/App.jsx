import { Routes, Route } from 'react-router-dom';
import UserTable from './components/UserTable';
import EditAddressPage from './pages/EditAddressPage';

function App() {
  return (
    <Routes>
      <Route path="/Intern-Task-01"                 element={<UserTable />} />
      <Route path="/edit-address/:id" element={<EditAddressPage />} />
    </Routes>
  );
}

export default App;