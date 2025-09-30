
import { createClient } from '@/Utils/supabase/server';
import { redirect, notFound } from 'next/navigation';

export default async function InvitePage({ params, searchParams }) {
  const supabase = await createClient();
  const { projectId } = await params;
  const { role } = await searchParams;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/invites/${projectId}?role=${role}`);
  }

  // Verificar si el usuario ha sido invitado
  const { data: projectMember, error: memberCheckError } = await supabase
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .eq('invitationStatus', 'invited')
    .single();

  if (memberCheckError || !projectMember) {
    notFound();
  }

  // Actualizar el estado de la invitación
  const { error: updateError } = await supabase
    .from('project_members')
    .update({
      invitationStatus: 'accepted',
      joined_at: new Date().toISOString(),
    })
    .eq('project_id', projectId)
    .eq('user_id', user.id);

  if (updateError) {
    throw updateError;
  }

  redirect(`/projects/${projectId}`);
}

