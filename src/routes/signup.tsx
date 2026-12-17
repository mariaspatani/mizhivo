import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/ableverse/PlayButton";
import { AuthShell, Field, inputClass } from "@/components/app/AuthShell";
import { homePathForRole, isEducatorRole, useAuth, type Role } from "@/lib/auth";
import { LANGS } from "@/lib/speech";
import { cn } from "@/lib/utils";
import {
  validateAge,
  validateConfirmPassword,
  validateEmail,
  validateInstitution,
  validateName,
  validatePassword,
  validateTerms,
  type ValidationErrors,
} from "@/utils/validators";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your AbleVerse account — Student, Parent or Teacher" },
      {
        name: "description",
        content:
          "Join AbleVerse as a student, parent or teacher and start inclusive AI-powered learning in Malayalam or English.",
      },
      { property: "og:title", content: "Create your AbleVerse account" },
      {
        property: "og:description",
        content: "Sign up as a student, parent or teacher on AbleVerse.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignupPage,
});

const roles: {
  id: Role;
  label: string;
  emoji: string;
  description: string;
  tone: string;
  selectedTone: string;
}[] = [
  {
    id: "student",
    label: "Student",
    emoji: "🧒",
    description: "Learn, play and grow with Lumi",
    tone: "bg-sky/20 border-sky/40",
    selectedTone: "bg-sky border-sky text-primary-foreground",
  },
  {
    id: "parent",
    label: "Parent",
    emoji: "👨‍👩‍👧",
    description: "Support your child's learning journey",
    tone: "bg-mint/25 border-mint/40",
    selectedTone: "bg-mint border-mint text-mint-foreground",
  },
  {
    id: "teacher",
    label: "General Teacher",
    emoji: "👩‍🏫",
    description: "Classes, lessons & assignments",
    tone: "bg-grape/20 border-grape/40",
    selectedTone: "bg-grape border-grape text-primary-foreground",
  },
  {
    id: "special_educator",
    label: "Special Educator",
    emoji: "🧩",
    description: "Individualized learning plans & goals",
    tone: "bg-grape/20 border-grape/40",
    selectedTone: "bg-grape border-grape text-primary-foreground",
  },
  {
    id: "speech_specialist",
    label: "Speech Specialist",
    emoji: "🗣️",
    description: "Communication & pronunciation support",
    tone: "bg-grape/20 border-grape/40",
    selectedTone: "bg-grape border-grape text-primary-foreground",
  },
  {
    id: "sign_instructor",
    label: "Sign Instructor",
    emoji: "🤟",
    description: "ISL & visual communication lessons",
    tone: "bg-grape/20 border-grape/40",
    selectedTone: "bg-grape border-grape text-primary-foreground",
  },
  {
    id: "occupational_therapist",
    label: "Occupational Therapist",
    emoji: "🖐️",
    description: "Fine motor & daily living activities",
    tone: "bg-grape/20 border-grape/40",
    selectedTone: "bg-grape border-grape text-primary-foreground",
  },
];

function SignupPage() {
  const navigate = useNavigate();
  const { isLoggedIn, role: authRole, loading, signUp } = useAuth();
  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [language, setLanguage] = useState("en");
  const [institution, setInstitution] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!loading && isLoggedIn && authRole) {
      void navigate({ to: homePathForRole(authRole), replace: true });
    }
  }, [loading, isLoggedIn, authRole, navigate]);

  function runValidation(): ValidationErrors {
    const next: ValidationErrors = {};
    const nameErr = validateName(
      fullName,
      role === "parent" ? "parent name" : isEducatorRole(role) ? "educator name" : "full name",
    );
    if (nameErr) next["fullName"] = nameErr;
    if (role === "student") {
      const ageErr = validateAge(age);
      if (ageErr) next["age"] = ageErr;
    }
    if (isEducatorRole(role)) {
      const instErr = validateInstitution(institution);
      if (instErr) next["institution"] = instErr;
    }
    const emailErr = validateEmail(email);
    if (emailErr) next["email"] = emailErr;
    const passErr = validatePassword(password);
    if (passErr) next["password"] = passErr;
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) next["confirmPassword"] = confirmErr;
    if (role === "student") {
      const termsErr = validateTerms(agreeTerms);
      if (termsErr) next["agreeTerms"] = termsErr;
    }
    return next;
  }

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      setErrors(runValidation());
    }
  }, [fullName, age, institution, email, password, confirmPassword, agreeTerms, role, touched]);

  function touchField(name: string) {
    setTouched((t) => ({ ...t, [name]: true }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validationErrors = runValidation();
    setErrors(validationErrors);
    setTouched({
      ["fullName"]: true,
      ["age"]: true,
      ["institution"]: true,
      ["email"]: true,
      ["password"]: true,
      ["confirmPassword"]: true,
      ["agreeTerms"]: true,
    });
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Let's fix those fields first 🌈");
      return;
    }
    setBusy(true);
    try {
      const cleanEmail = email.trim();
      const result = await signUp({
        email: cleanEmail,
        password,
        fullName: fullName.trim(),
        role,
        age: role === "student" ? Number(age) : undefined,
        language: role === "student" ? language : undefined,
        institution: role === "teacher" ? institution.trim() : undefined,
      });

      if (result.emailConfirmationRequired) {
        toast.success("Account created! 📧 Please verify your email, then log in.");
      } else {
        toast.success("Account created! 🎉 Please log in to get started.");
      }

      void navigate({
        to: "/login",
        search: {
          email: cleanEmail,
          from: "signup",
          role,
          ...(result.emailConfirmationRequired ? { verify: "1" } : {}),
        },
        replace: true,
      });
    } catch (err) {
      const friendly = err instanceof Error ? err.message : "Something went wrong. Try again! 🤗";
      toast.error(friendly);
    } finally {
      setBusy(false);
    }
  }

  const buttonTone: "sky" | "mint" | "grape" =
    role === "student" ? "sky" : role === "parent" ? "mint" : "grape";

  return (
    <AuthShell
      title="Join AbleVerse ✨"
      subtitle="Choose who you are and we'll set everything up."
      footer={
        <>
          Already with us?{" "}
          <Link to="/login" className="font-extrabold text-primary underline">
            Log in
          </Link>
        </>
      }
    >
      <div className="mb-6 grid gap-3 grid-cols-2 sm:grid-cols-3">
        {roles.map((r) => {
          const selected = role === r.id;
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setRole(r.id)}
              className={cn(
                "rounded-[1.5rem] border-2 p-5 text-left transition-all",
                selected
                  ? `${r.selectedTone} -translate-y-1 shadow-lg`
                  : `${r.tone} bg-card hover:-translate-y-0.5`,
              )}
            >
              <span className="text-4xl" aria-hidden="true">
                {r.emoji}
              </span>
              <h3 className="mt-3 font-display text-xl font-extrabold">{r.label}</h3>
              <p className={cn("mt-1 text-sm font-bold", selected ? "opacity-90" : "text-muted-foreground")}>
                {r.description}
              </p>
            </button>
          );
        })}
      </div>

      <form onSubmit={onSubmit} className="grid gap-5">
        <Field label={role === "parent" ? "Parent Name" : isEducatorRole(role) ? "Educator / Specialist Name" : "Full Name"}>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            onBlur={() => touchField("fullName")}
            placeholder={role === "student" ? "Aarav Krishnan" : role === "parent" ? "Priya Krishnan" : "Ms. Lakshmi"}
            className={cn(
              inputClass,
              touched["fullName"] && errors["fullName"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["fullName"] && errors["fullName"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
              {errors["fullName"]}
            </p>
          ) : null}
        </Field>

        {role === "student" ? (
          <>
            <Field label="Age">
              <input
                type="number"
                min={3}
                max={18}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                onBlur={() => touchField("age")}
                placeholder="8"
                className={cn(
                  inputClass,
                  touched["age"] && errors["age"] && "border-coral focus-visible:border-coral",
                )}
              />
              {touched["age"] && errors["age"] ? (
                <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
                  {errors["age"]}
                </p>
              ) : null}
            </Field>

            <Field label="Preferred Language">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={inputClass}
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
            </Field>
          </>
        ) : null}

        {isEducatorRole(role) ? (
          <Field label="Institution">
            <input
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              onBlur={() => touchField("institution")}
              placeholder="Bright Stars Academy"
              className={cn(
                inputClass,
                touched["institution"] && errors["institution"] && "border-coral focus-visible:border-coral",
              )}
            />
            {touched["institution"] && errors["institution"] ? (
              <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
                {errors["institution"]}
              </p>
            ) : null}
          </Field>
        ) : null}

        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => touchField("email")}
            placeholder="you@example.com"
            className={cn(
              inputClass,
              touched["email"] && errors["email"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["email"] && errors["email"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
              {errors["email"]}
            </p>
          ) : null}
        </Field>

        <Field label="Password" hint="Minimum 8 characters">
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => touchField("password")}
            placeholder="••••••••"
            className={cn(
              inputClass,
              touched["password"] && errors["password"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["password"] && errors["password"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
              {errors["password"]}
            </p>
          ) : null}
        </Field>

        <Field label="Confirm Password">
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => touchField("confirmPassword")}
            placeholder="••••••••"
            className={cn(
              inputClass,
              touched["confirmPassword"] && errors["confirmPassword"] && "border-coral focus-visible:border-coral",
            )}
          />
          {touched["confirmPassword"] && errors["confirmPassword"] ? (
            <p role="alert" className="mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
              {errors["confirmPassword"]}
            </p>
          ) : null}
        </Field>

        {role === "student" ? (
          <label className="flex items-start gap-3 rounded-2xl bg-sun/15 px-4 py-3">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              onBlur={() => touchField("agreeTerms")}
              className="mt-1 size-5 rounded border-border accent-sky"
            />
            <span className="text-sm font-bold text-foreground">
              I agree to the Terms of Service and Privacy Policy 📜
            </span>
          </label>
        ) : null}
        {touched["agreeTerms"] && errors["agreeTerms"] ? (
          <p role="alert" className="-mt-2 rounded-2xl bg-coral/15 px-4 py-2 text-sm font-bold">
            {errors["agreeTerms"]}
          </p>
        ) : null}

        <PlayButton tone={buttonTone} size="lg" type="submit" disabled={busy} className="w-full">
          {busy ? "Creating account…" : `Create ${role[0]!.toUpperCase()}${role.slice(1)} Account`}
        </PlayButton>
      </form>
    </AuthShell>
  );
}
