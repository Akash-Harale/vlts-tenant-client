// NotFound.js
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={styles.container}>
      <h1 style={styles.code}>404</h1>
      <h2 style={styles.title}>Oops! Page Not Found</h2>
      <p style={styles.text}>
        The page you're looking for doesn't exist or has been moved.
      </p>

      <Link to="/" style={styles.button}>
        Go Back Home
      </Link>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    color: "#fff",
    textAlign: "center",
    fontFamily: "Arial",
  },
  code: {
    fontSize: "120px",
    margin: 0,
    fontWeight: "bold",
    height:'64px'
  },
  title: {
    fontSize: "32px",
    margin: "10px 0",
  },
  text: {
    fontSize: "18px",
    marginBottom: "20px",
    maxWidth: "400px",
  },
  button: {
    padding: "12px 24px",
    background: "#fff",
    color: "#333",
    borderRadius: "25px",
    textDecoration: "none",
    fontWeight: "bold",
    transition: "0.3s",
  },
};