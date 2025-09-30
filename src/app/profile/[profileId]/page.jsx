
import { users } from '@/Utils/users';
import { createClient } from '@/Utils/supabase/server';
import { notFound } from 'next/navigation';
import { ProfileView } from './ProfileView';

async function getUser(profileId) {
  try {
    const user = await users.getUser(profileId);
    if (!user) throw new Error('User not found');
    return user;
  } catch (error) {
    notFound();
  }
}

export default async function ProfileViewingPage({ params }) {
  const { profileId } = await params;

  const user = await getUser(profileId);
  const supabase = await createClient();
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();
  const isOwnProfile = currentUser?.id === user.id;

  return <ProfileView user={user} isOwnProfile={isOwnProfile} />;
}

