"use client";

import React from "react";
import { FaGoogle } from "react-icons/fa";

const LoginSignInOptions: React.FC = () => {
  const handleGoogleSignIn = () => {
    console.log("Sign in with Google clicked");
    alert("Google sign-in flow would start here.");
  };

  return (
    <div className="space-y-4">
      {/* Divider with "or" */}
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border"></div>
        <span className="px-4 text-sm text-muted-foreground">
          or continue with
        </span>
        <div className="flex-1 border-t border-border"></div>
      </div>


      <button
        onClick={handleGoogleSignIn}
        className="w-full flex items-center justify-center gap-3 py-2 rounded-lg border border-border bg-background   text-foreground hover:bg-muted/50 transition-colors duration-200 p-4"
      >
        <FaGoogle className="w-5 h-5 text-[#DB4437]" /> {/* Google's red */}
        <span className="font-medium">Sign in with Google</span>
      </button>

     
    </div>
  );
};

export default LoginSignInOptions;
