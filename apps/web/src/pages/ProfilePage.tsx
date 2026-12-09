import { ButtonLink } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { useAuth } from "../features/auth/AuthContext";
import { ProfileForm } from "../features/profile/components/ProfileForm";
import { ProfileIdentityCard } from "../features/profile/components/ProfileIdentityCard";

/** Signed-in page for viewing and editing the user profile. */
export function ProfilePage() {
  const { user, updateUser } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-6">
      <PageHeader
        title="Seu perfil"
        description="Atualize como você aparece para outros usuários do Fastwork."
        actions={
          <ButtonLink to={`/perfil/${user.id}`} variant="secondary" size="sm">
            Ver perfil público
          </ButtonLink>
        }
      />

      <ProfileIdentityCard user={user} updateUser={updateUser} />
      <ProfileForm user={user} updateUser={updateUser} />
    </div>
  );
}
