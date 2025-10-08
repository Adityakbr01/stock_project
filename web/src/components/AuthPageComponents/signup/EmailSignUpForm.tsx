"use client";
import { usePersonalInfo } from "@/hooks/TanStack/mutations/user/usePersonalInfo";
import { useRegister } from "@/hooks/TanStack/mutations/user/useRegister";
import { useResendOtp } from "@/hooks/TanStack/mutations/user/useResendOtp";
import { useVerifyOtp } from "@/hooks/TanStack/mutations/user/useVerifyOtp";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import EmailStep from "./EmailStep";
import OtpStep from "./OtpStep";
import PersonalStep from "./PersonalStep";
import { AxiosError } from "axios";

// Zod schemas
const emailSchema = z.object({
    email: z.email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

const otpSchema = z.object({
    otp: z.string().length(6, "Please enter a valid 6-digit OTP"),
});

const personalSchema = z.object({
    name: z.string().min(1, "Name is required"),
    phone: z.string().min(10, "Phone must be at least 10 characters"),
});

export type EmailFormData = z.infer<typeof emailSchema>;
export type OtpFormData = z.infer<typeof otpSchema>;
export type PersonalFormData = z.infer<typeof personalSchema>;


function EmailSignUpForm() {
    const router = useRouter(); // Add this line
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [step, setStep] = useState(1); // 1 = email/password, 2 = OTP, 3 = personal info
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState("");
    const otpInputRef = useRef<HTMLInputElement>(null);

    const registerMutation = useRegister();
    const verifyOtpMutation = useVerifyOtp();
    const resendOtpMutation = useResendOtp();
    const personalInfoMutation = usePersonalInfo();


    // Persist step
    useEffect(() => {
        const savedStep = localStorage.getItem("authStep");
        const savedEmail = localStorage.getItem("authEmail");
        if (savedStep && savedEmail) {
            setStep(parseInt(savedStep));
            setEmail(savedEmail);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("authStep", step.toString());
        if (step > 1) {
            localStorage.setItem("authEmail", email);
        }
    }, [step, email]);

    // Auto focus OTP
    useEffect(() => {
        if (step === 2 && otpInputRef.current) {
            otpInputRef.current.focus();
        }
    }, [step]);

    // Step 1: Email/Password Form
    const emailForm = useForm<EmailFormData>({
        resolver: zodResolver(emailSchema),
        defaultValues: { email: "", password: "" },
    });

    const onEmailSubmit = async (data: EmailFormData) => {
        setEmail(data.email);
        registerMutation.mutate(data, {
            onSuccess: () => {
                setStep(2); // Go to OTP step
            },
            onError: (error: unknown) => {
                const axiosError = error as AxiosError<{ message: string }>;
                console.log(axiosError.status === 409)
                if (axiosError.status === 409) {
                    setStep(2);
                }
                setResendMessage(
                    axiosError.response?.data?.message || "Failed to resend OTP"
                );
            },
            onSettled: () => setLoading(false),
        });
        setLoading(true);
    };

    // Step 2: OTP Form
    const otpForm = useForm<OtpFormData>({
        resolver: zodResolver(otpSchema),
        defaultValues: { otp: "" },
    });

    const onOtpSubmit = async (data: OtpFormData) => {
        setLoading(true);
        verifyOtpMutation.mutate(
            { email, otp: data.otp },
            {
                onSuccess: () => {
                    setStep(3); // Go to personal info
                },
                // 2️⃣ OTP validation
                onError: (error: unknown) => {
                    const axiosError = error as AxiosError<{ message: string }>;
                    otpForm.setError("otp", {
                        message: axiosError.response?.data?.message || "Invalid OTP",
                    });
                },
                onSettled: () => setLoading(false),
            }
        );
    };


    const handleResendOtp = async () => {
        setResendLoading(true);
        setResendMessage("");

        resendOtpMutation.mutate(
            { email },
            {
                onSuccess: (data) => {
                    setResendMessage(data.message || "OTP sent successfully");
                },
                onError: (error: unknown) => {
                    const axiosError = error as AxiosError<{ message: string }>;
                    emailForm.setError("root", {
                        message: axiosError.response?.data?.message || "Something went wrong",
                    });
                },
                onSettled: () => setResendLoading(false),
            }
        );
    };


    // Step 3: Personal Info Form
    const personalForm = useForm<PersonalFormData>({
        resolver: zodResolver(personalSchema),
        defaultValues: { name: "", phone: "" },
    });

    const onPersonalSubmit = async (data: PersonalFormData) => {
        setLoading(true);
        personalInfoMutation.mutate(
            { email, ...data },
            {
                onSuccess: () => {
                    // Cleanup
                    emailForm.reset();
                    otpForm.reset();
                    personalForm.reset();
                    setEmail("");
                    setStep(1);
                    localStorage.removeItem("authStep");
                    localStorage.removeItem("authEmail");
                    router.push("/signin");
                },
                onError: (error: unknown) => {
                    // Cast error safely
                    const axiosError = error as AxiosError<{ message: string }>;
                    personalForm.setError("root", {
                        message: axiosError.response?.data?.message || "Failed to save personal info",
                    });
                },
                onSettled: () => setLoading(false),
            }
        );
    };


    const handleBack = () => {
        if (step === 2) {
            otpForm.reset();
            setResendMessage("");
        } else if (step === 3) {
            personalForm.reset();
        }
        setStep(step - 1);
    };

    const { errors: emailErrors } = emailForm.formState;
    const { errors: otpErrors } = otpForm.formState;
    const { errors: personalErrors } = personalForm.formState;

    const togglePassword = () => setShowPassword(!showPassword);

    return (
        <>
            {step === 1 ? (
                <EmailStep
                    form={emailForm}
                    showPassword={showPassword}
                    togglePassword={togglePassword}
                    loading={loading}
                    errors={emailErrors}
                    onSubmit={onEmailSubmit}
                />
            ) : step === 2 ? (
                <OtpStep
                    form={otpForm}
                    email={email}
                    loading={loading}
                    resendLoading={resendLoading}
                    resendMessage={resendMessage}
                    onResend={handleResendOtp}
                    onBack={handleBack}
                    otpInputRef={otpInputRef}
                    errors={otpErrors}
                    onSubmit={onOtpSubmit}
                />
            ) : step === 3 ? (
                <PersonalStep
                    form={personalForm}
                    loading={loading}
                    onBack={handleBack}
                    errors={personalErrors}
                    onSubmit={onPersonalSubmit}
                />
            ) : null}
        </>
    );
}

export default EmailSignUpForm;