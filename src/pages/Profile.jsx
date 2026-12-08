import React, { useEffect, useRef, useState } from "react";
import { uploadAvatar } from "../api/auth";
import { toLocalMobile } from "../utils/phone";
import { useAuth } from "../context/NewAuthContext";
import Orders from "./Orders";
import { Loader2 } from "lucide-react";
import BracketButton from "../components/ui/BracketButton";
import { FormMessage } from "../components/account/AuthUI";
import ProfileInputTile from "../components/ProfileInputTile";
import AddressBook from "../components/AddressBook";
import AccountSecurity from "../components/AccountSecurity";

const Profile = () => {
  const { user, isLoading, updateUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInput = useRef(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    avatar: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: toLocalMobile(user.phone),
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.firstName?.trim() || !formData.lastName?.trim()) {
      setError("First name and last name are required");
      return false;
    }

    return true;
  };

  const chooseAvatar = async (file) => {
    if (!file) return;
    setError("");
    setSuccess("");
    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(file);
      setFormData((prev) => ({ ...prev, avatar: url }));
      setAvatarBroken(false);
    } catch (err) {
      setError(err.message || "Could not upload your picture. Please try again.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) return;

    try {
      setUpdateLoading(true);

      // Prepare update payload
      const updatePayload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        avatar: formData.avatar.trim() || null,
        phone: formData.phone.trim() || undefined,
      };
      await updateUser(updatePayload);
      setSuccess("Profile updated successfully!");
      setIsEditing(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Profile update error:", error);
      if (error.message.includes("Session expired")) {
        setError("Your session has expired. Please log in again.");
        setTimeout(() => logout(), 2000);
      } else {
        setError(
          error.message || "Failed to update profile. Please try again."
        );
      }
    } finally {
      setUpdateLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted" aria-label="Loading" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="px-site pb-section pt-8 sm:pt-12">
        <h1 className="font-display text-h1 uppercase">Account</h1>
        <div className="mt-6">
          <FormMessage tone="ok">Log in to see your account.</FormMessage>
          <BracketButton to="/login?returnTo=%2Fprofile" variant="accent" className="-ml-2">
            Log in
          </BracketButton>
        </div>
      </div>
    );
  }

  return (
    <div className="px-site pb-section pt-8 sm:pt-12">
      <p className="label text-muted">Account</p>
      <h1 className="mt-2 font-display text-h1 uppercase">Hi, {user.firstName || "there"}</h1>

      <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-gutter">
        <div className="space-y-14 lg:col-span-5">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl uppercase leading-none">Details</h2>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                disabled={updateLoading}
                className="inline-flex min-h-tap items-center font-mono text-label uppercase text-accent underline hover:text-ink disabled:opacity-50"
              >
                {isEditing ? "Cancel" : "Edit"}
              </button>
            </div>

            {error && <FormMessage>{error}</FormMessage>}
            {success && <FormMessage tone="ok">{success}</FormMessage>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-start gap-4">
                {formData.avatar && !avatarBroken ? (
                  <img
                    src={formData.avatar}
                    alt=""
                    className="h-20 w-20 shrink-0 bg-photo object-cover"
                    onError={() => setAvatarBroken(true)}
                  />
                ) : (
                  <span aria-hidden="true" className="grid h-20 w-20 shrink-0 place-items-center bg-ink font-display text-3xl uppercase text-paper">
                    {(formData.firstName?.[0] ?? "") + (formData.lastName?.[0] ?? "") || "?"}
                  </span>
                )}
                <div className="grid flex-1 gap-4 sm:grid-cols-2">
                  <ProfileInputTile isDisable={isEditing} title="First name" name="firstName" value={formData.firstName} handleInputChange={handleInputChange} required />
                  <ProfileInputTile isDisable={isEditing} title="Last name" name="lastName" value={formData.lastName} handleInputChange={handleInputChange} required />
                </div>
              </div>

              {isEditing && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInput.current?.click()}
                    className="inline-flex min-h-tap items-center gap-2 font-mono text-label uppercase underline hover:text-accent disabled:opacity-50"
                  >
                    {uploadingAvatar && <Loader2 className="h-4 w-4 animate-spin" />}
                    {uploadingAvatar ? "Uploading…" : formData.avatar ? "Change photo" : "Add photo"}
                  </button>
                  {formData.avatar && !uploadingAvatar && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, avatar: "" }))}
                      className="inline-flex min-h-tap items-center font-mono text-label uppercase text-muted underline hover:text-accent"
                    >
                      Remove photo
                    </button>
                  )}
                  <span className="w-full text-xs text-muted">JPG, PNG or WebP, up to 5 MB. Saved when you save changes.</span>
                  <input
                    ref={avatarInput}
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    aria-label="Profile photo"
                    onChange={(e) => {
                      chooseAvatar(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </div>
              )}

              <ProfileInputTile isDisable={false} title="Email" name="email" value={formData.email} handleInputChange={() => {}} readOnly />
              <ProfileInputTile
                isDisable={isEditing}
                title="Phone"
                name="phone"
                value={formData.phone}
                handleInputChange={handleInputChange}
                placeholder="10-digit mobile number"
              />

              {isEditing && (
                <BracketButton type="submit" variant="solid" full disabled={updateLoading || uploadingAvatar}>
                  {updateLoading ? "Saving…" : "Save changes"}
                </BracketButton>
              )}
            </form>
          </section>

          <AddressBook />
          <AccountSecurity />
        </div>

        <div className="lg:col-span-7">
          <Orders embedded />
        </div>
      </div>
    </div>
  );
};


export default Profile;
