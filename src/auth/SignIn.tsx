import React, { useState, useEffect } from "react";
import { auth, provider } from "../firebaseConfig";
import { 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword 
} from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  console.log("SignIn rendered - loading:", loading, "user:", user?.email);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      console.log("User already logged in, redirecting to /home");
      navigate("/home");
    }
  }, [user, loading, navigate]);

  // Show loading state
  if (loading) {
    return (
      <div style={{ 
        padding: "30px", 
        color: "white",
        backgroundColor: "#0f172a",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <p>Loading authentication...</p>
      </div>
    );
  }

  const loginWithGoogle = async () => {
    try {
      setIsSubmitting(true);
      setError("");
      console.log("Attempting Google sign in...");
      await signInWithPopup(auth, provider);
      console.log("Google sign in successful");
      navigate("/home");
    } catch (err: any) {
      console.error("Google sign in error:", err);
      setError(err.message || "Failed to sign in with Google");
      setIsSubmitting(false);
    }
  };

  const loginWithEmail = async () => {
    try {
      if (!email || !password) {
        setError("Please enter email and password");
        return;
      }
      setIsSubmitting(true);
      setError("");
      console.log("Attempting email sign in...");
      await signInWithEmailAndPassword(auth, email, password);
      console.log("Email sign in successful");
      navigate("/home");
    } catch (err: any) {
      console.error("Email sign in error:", err);
      setError(err.message || "Failed to sign in");
      setIsSubmitting(false);
    }
  };

  const createAccount = async () => {
    try {
      if (!email || !password) {
        setError("Please enter email and password");
        return;
      }
      setIsSubmitting(true);
      setError("");
      console.log("Attempting to create account...");
      await createUserWithEmailAndPassword(auth, email, password);
      console.log("Account created successfully");
      navigate("/home");
    } catch (err: any) {
      console.error("Account creation error:", err);
      setError(err.message || "Failed to create account");
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ 
      padding: "40px 20px",
      backgroundColor: "#0f172a",
      minHeight: "100vh",
      color: "white",
      fontFamily: "Arial, sans-serif",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <div style={{
        backgroundColor: "#1e293b",
        padding: "40px",
        borderRadius: "8px",
        maxWidth: "400px",
        width: "100%"
      }}>
        <h1 style={{ 
          fontSize: "28px", 
          marginBottom: "30px",
          textAlign: "center"
        }}>
          Login
        </h1>

        <div style={{ marginBottom: "20px" }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "15px",
              backgroundColor: "#0f172a",
              color: "white",
              border: "1px solid #475569",
              borderRadius: "4px",
              boxSizing: "border-box",
              fontSize: "14px"
            }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "15px",
              backgroundColor: "#0f172a",
              color: "white",
              border: "1px solid #475569",
              borderRadius: "4px",
              boxSizing: "border-box",
              fontSize: "14px"
            }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <button 
            onClick={loginWithEmail}
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "10px",
              backgroundColor: isSubmitting ? "#475569" : "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              fontSize: "14px",
              fontWeight: "bold",
              transition: "background-color 0.2s"
            }}
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
          
          <button 
            onClick={createAccount}
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px",
              marginBottom: "10px",
              backgroundColor: isSubmitting ? "#475569" : "#10b981",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              fontSize: "14px",
              fontWeight: "bold",
              transition: "background-color 0.2s"
            }}
          >
            {isSubmitting ? "Creating Account..." : "Sign Up"}
          </button>
        </div>

        <div style={{ 
          borderBottom: "1px solid #475569",
          marginBottom: "20px"
        }}></div>

        <button 
          onClick={loginWithGoogle}
          disabled={isSubmitting}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "20px",
            backgroundColor: isSubmitting ? "#475569" : "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            fontSize: "14px",
            fontWeight: "bold",
            transition: "background-color 0.2s"
          }}
        >
          {isSubmitting ? "Signing In..." : "Continue with Google"}
        </button>

        {error && (
          <p style={{ 
            color: "#fca5a5", 
            fontSize: "14px",
            textAlign: "center",
            marginTop: "10px",
            padding: "10px",
            backgroundColor: "#7f1d1d",
            borderRadius: "4px"
          }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default SignIn;