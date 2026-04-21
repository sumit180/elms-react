"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

import SignInWithEmailModal from "../email/SignInWithEmailModal";
import RegisterWithPhoneModal from "./RegisterWithPhoneModal";
import AuthContinueWithBtn from "@/components/commonComp/AuthContinueWithBtn";
import SignUpWithPhoneNumberModal from "./SignUpWithPhoneNumberModal";
import toast from 'react-hot-toast';
import { userExists } from "@/utils/api/auth/userExists/userExistsApi";
import { useTranslation } from "@/hooks/useTranslation";
import RegistrationOptionsModal from "../RegistrationOptionsModal";
import ar from 'react-phone-input-2/lang/ar.json';
import { currentLanguageSelector, isRTLSelector } from '@/redux/reducers/languageSlice';
import { useSelector } from 'react-redux';

interface SignInWithPhoneModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  handleRegisterClick: (modal: string) => void;
  handlePhoneClick: () => void;
  handleEmailClick: () => void;
  setIsRegisterOptionModalOpen: (isOpen: boolean) => void;
  isRegisterOptionModalOpen: boolean;
}

const SignInWithPhoneModal: React.FC<SignInWithPhoneModalProps> = ({
  isOpen,
  onOpenChange,
  setIsRegisterOptionModalOpen,
  isRegisterOptionModalOpen,
  handleRegisterClick,
  handlePhoneClick,
  handleEmailClick
}) => {
  const [phoneNumber, setPhoneNumber] = useState<{
    number: string;
    countryCode: string;
  }>({
    number: "",
    countryCode: "",
  });

  useEffect(() => {
    if (isOpen) {
      setPhoneNumber({
        number: "",
        countryCode: "",
      });
    }
  }, [isOpen]);

  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const mobileNumber = phoneNumber.number.replace(phoneNumber.countryCode, '');
  const isRTL = useSelector(isRTLSelector);

  const { t } = useTranslation();

  const handleRegisterOptionsClick = () => {
    setIsRegisterOptionModalOpen(true);
    onOpenChange(false);
  }

  const handleUserExists = async () => {
    try {
      // Build request (aligning with reference flow structure)
      const formData = new FormData();
      formData.append('mobile', mobileNumber);
      formData.append('country_calling_code', phoneNumber.countryCode);

      const response = await userExists({
        mobile: mobileNumber,
        country_calling_code: phoneNumber.countryCode,
      });


      const { data } = response;
      const isNewUser = data?.data?.is_new_user;

      if (isNewUser) {
        // setIsRegisterOptionModalOpen(true);
        setIsRegisterModalOpen(true)
        onOpenChange(false);
      } else {
        setIsSignUpModalOpen(true);
        onOpenChange(false);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error checking user existence:', error);
      const apiMessage = error?.response?.data?.message;
      if (apiMessage) {
        console.error('API Error:', apiMessage);
        toast.error(apiMessage);
      } else {
        console.error('Network error or unknown error');
        toast.error('Unexpected error checking user.');
      }

      // Default to sign up modal on error (kept consistent with phone flow)
      setIsSignUpModalOpen(true);
      onOpenChange(false);
    }
  }

  const handlePhoneChange = () => {
    setIsRegisterOptionModalOpen(false);
    onOpenChange(true);
  };

  const handlePhoneNumber = (value: string,
    country: { dialCode: string; name: string; countryCode: string }) => {
    setPhoneNumber({
      number: value || "",
      countryCode: country.dialCode || "",
    });
  }

  const handleSignInClick = () => {
    setIsRegisterOptionModalOpen(false);
    onOpenChange(true);
  };

  // Create a wrapper function to match the expected signature
  const handleSetPhoneNumber = (phoneNumber: string, countryCode: string) => {
    setPhoneNumber({
      number: phoneNumber,
      countryCode: countryCode,
    });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[450px] p-0 bg-white rounded-2xl shadow-xl max-h-[calc(100vh-220px)]  overflow-y-auto customScrollbar">
          <DialogTitle className="sr-only">
            {t("sign_in_with_phone_number")}
          </DialogTitle>

          <div className="px-4 pt-10 pb-0! flex justify-between items-center sm:pt-4">
            <div className="w-full">
              <h2 className="text-xl font-semibold text-gray-900">
                {t("sign_in_create_account")}
              </h2>
              <p className="text-sm text-gray-500">
                {t("enter_mobile_description")}
              </p>
            </div>
          </div>

          {/* divider */}
          <hr className="border-gray-200" />

          <div className="px-4">
            <div className="mb-4">
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1 requireField">
                {t("phone_number")}
              </label>
              <div className={isRTL ? "rtl-phone-input" : ""}>
                <PhoneInput
                  country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY_CODE || "in"}
                  value={phoneNumber.number}
                  onChange={handlePhoneNumber}
                  inputProps={{
                    name: "contactNumber",
                    id: "contactNumber",
                    required: true,
                    className: `w-full  border border-gray-300 rounded-md phone-input-custom bg-[#F8F8F9] ${isRTL ? "pr-14 pl-2 text-right" : "pl-12"}`,
                  }}
                  localization={isRTL ? ar : undefined}
                  placeholder="1234567890"
                />
              </div>
            </div>

            <Button
              onClick={handleUserExists}
              className="w-full primaryBg text-white font-normal py-2.5 h-12 rounded-md hover:hoverBgColor transition-all duration-300 md:text-xl"
              disabled={!phoneNumber.number || phoneNumber.number.length < 8}
            >
              {t("continue")}
            </Button>
            <div className="flexCenter mt-4 gap-1">
              {t('don_t_have_an_account')}<span className="primaryColor font-semibold cursor-pointer" onClick={handleRegisterOptionsClick}> {t('register_now')}</span>
            </div>
          </div>

          <AuthContinueWithBtn onOpenChange={onOpenChange} handlePhoneClick={handlePhoneClick} isMobileModal={true} handleEmailClick={handleEmailClick} />

        </DialogContent>
      </Dialog>

      <RegistrationOptionsModal
        isOpen={isRegisterOptionModalOpen}
        onOpenChange={setIsRegisterOptionModalOpen}
        handleRegisterClick={(modal: string) => handleRegisterClick(modal)}
        onSignInClick={handleSignInClick}
      />

      <SignInWithEmailModal
        isOpen={isEmailModalOpen}
        onOpenChange={setIsEmailModalOpen}
        handlePhoneClick={handlePhoneClick}
        handleRegisterClick={handleRegisterClick}
      />

      {/* SignUpWithPhoneNumberModal */}
      <SignUpWithPhoneNumberModal
        isOpen={isSignUpModalOpen}
        onOpenChange={setIsSignUpModalOpen}
        phoneNumber={phoneNumber.number}
        countryCode={phoneNumber.countryCode}
        setPhoneNumber={handleSetPhoneNumber}
        handlePhoneClick={handlePhoneClick}
        handleEmailClick={handleEmailClick}
        handleRegisterClick={handleRegisterClick}
      />

      <RegisterWithPhoneModal
        isOpen={isRegisterModalOpen}
        onOpenChange={setIsRegisterModalOpen}
        phoneNumber={phoneNumber.number}
        countryCode={phoneNumber.countryCode}
        setPhoneNumber={handleSetPhoneNumber}
        onSignInClick={handleSignInClick}
        onPhoneChange={handlePhoneChange}
        handlePhoneClick={handlePhoneClick}
        handleEmailClick={handleEmailClick}
        handlePhoneChange={handlePhoneChange}
      />
    </>
  );
};

export default SignInWithPhoneModal;
