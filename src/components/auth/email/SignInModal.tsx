"use client";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
// Import the RegisterModal and SignInWithPhoneModal components
import RegisterModal from "./RegisterModal";
import SignInWithPhoneModal from "../phone/SignInWithPhoneModal";
import SignInWithEmailModal from "./SignInWithEmailModal";
import SignUpWithPhoneNumberModal from "../phone/SignUpWithPhoneNumberModal";
import AuthContinueWithBtn from "@/components/commonComp/AuthContinueWithBtn";
import { userExists } from '@/utils/api/auth/userExists/userExistsApi';
import {
  isUserExistsResponseSuccess,
  extractUserExistsData,
  extractErrorMessage
} from '@/utils/api/auth/userExists/userExistsHelpers';
import toast from 'react-hot-toast';
import { useTranslation } from '@/hooks/useTranslation';
import { useDispatch } from "react-redux";
import { setIsLoginModalOpen } from "@/redux/reducers/helpersReducer";


// Define the form schema using Zod
const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
});

interface SignInModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  setIsRegisterOptionModalOpen: (isOpen: boolean) => void;
  isRegisterOptionModalOpen: boolean;
}

const SignInModal: React.FC<SignInModalProps> = ({ isOpen, onOpenChange, setIsRegisterOptionModalOpen, isRegisterOptionModalOpen }) => {

  const { t } = useTranslation();
  const dispatch = useDispatch();

  // Add state for the RegisterModal visibility
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerWith, setRegisterWith] = useState({
    email: false,
    phone: false,
  });
  // Add state for the Phone Modal visibility
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);

  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpWithPhoneNumberOpen, setIsSignUpWithPhoneNumberOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState({
    number: "",
    countryCode: "",
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // Handle toggling between sign-in and register modals
  const handleSignInClick = () => {
    setIsRegisterModalOpen(false);
    // onOpenChange(true);
    setIsSignInOpen(true);
  };

  // Handle going back to edit email
  const handleEmailChange = () => {
    setIsRegisterModalOpen(false);
    onOpenChange(true);
  };

  // Handle opening phone modal
  const handlePhoneClick = () => {
    setIsSignUpWithPhoneNumberOpen(true);
    setIsSignInOpen(false);
    onOpenChange(false);
  };

  // Handle opening email modal
  const handleEmailClick = () => {
    setIsSignInOpen(true);
    onOpenChange(false);
    setIsPhoneModalOpen(false);
    setIsSignUpWithPhoneNumberOpen(false);
  };

  const handleRegisterClick = (modal: string) => {
    setRegisterWith({
      email: modal === 'email' ? true : false,
      phone: modal === 'phone' ? true : false,
    });
    setIsRegisterModalOpen(true);
    onOpenChange(false);
    setIsSignInOpen(false);
  };

  const handleUserExists = async () => {
    try {
      // Get email from form
      const email = form.getValues().email;

      // Prepare exists check data
      const existsData = {
        email: email,
      };

      // Call the new userExists API
      const response = await userExists(existsData);

      // Handle successful response
      if (isUserExistsResponseSuccess(response)) {
        const existsData = extractUserExistsData(response);

        if (existsData) {
          if (existsData.is_new_user) {
            // User is new - show register modal
            setIsRegisterModalOpen(true);
            onOpenChange(false);
          } else {
            // User exists - show sign in modal
            setIsSignInOpen(true);
            onOpenChange(false);
          }
        }
      } else {
        // Handle error response
        const errorMessage = extractErrorMessage(response);
        console.error('User Exists API Error:', {
          error: response.error,
          message: response.message,
          code: response.code
        });
        // Show error message to user
        toast.error(errorMessage);
      }

    } catch (error) {
      console.error('Unexpected Error:', error);
      toast.error(t("unexpected_error_checking_user"));

      // Default to sign in modal on error
      setIsSignInOpen(true);
      onOpenChange(false);
    }
  }

  const handleResetMainModal = () => {
    form.reset();
  }

  useEffect(() => {
    if (!isOpen) {
      dispatch(setIsLoginModalOpen(false));
    }
  }, [isOpen]);


  return (
    <>
      {/* Register Modal */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onOpenChange={setIsRegisterModalOpen}
        registerWith={registerWith}
        onSignInClick={handleSignInClick}
        handleEmailClick={handleEmailClick}
        handlePhoneClick={handlePhoneClick}
        handleRegisterClick={handleRegisterClick}
      />

      {/* Phone Sign In Modal */}
      <SignInWithPhoneModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        handleRegisterClick={(modal: string) => handleRegisterClick(modal)}
        handlePhoneClick={handlePhoneClick}
        handleEmailClick={handleEmailClick}
        setIsRegisterOptionModalOpen={setIsRegisterOptionModalOpen}
        isRegisterOptionModalOpen={isRegisterOptionModalOpen}
      />
      <SignInWithEmailModal
        isOpen={isSignInOpen}
        onOpenChange={setIsSignInOpen}
        email={form.getValues().email}
        handlePhoneClick={handlePhoneClick}
        handleResetMainModal={handleResetMainModal}
        handleRegisterClick={handleRegisterClick}
      />

      {/* SignUpWithPhoneNumberModal */}
      <SignUpWithPhoneNumberModal
        isOpen={isSignUpWithPhoneNumberOpen}
        onOpenChange={setIsSignUpWithPhoneNumberOpen}
        phoneNumber={phoneNumber.number}
        countryCode={phoneNumber.countryCode}
        setPhoneNumber={(num, code) => setPhoneNumber({ number: num, countryCode: code })}
        handlePhoneClick={handlePhoneClick}
        handleEmailClick={handleEmailClick}
        handleRegisterClick={handleRegisterClick}
      />
    </>
  );
};

export default SignInModal;
