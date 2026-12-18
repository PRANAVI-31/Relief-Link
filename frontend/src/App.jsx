import ToastContainer from './components/common/ToastContainer'
import AppRoutes from './routes/AppRoutes'

/**
 * Root ReliefLink application shell.
 */
function App() {
  return (
    <>
      <AppRoutes />
      <ToastContainer />
    </>
  )
}

export default App
