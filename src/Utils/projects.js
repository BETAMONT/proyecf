// utils/projects.js
import { createClient } from './supabase/client.js';

const supabase = createClient();

export const projects = {
  management: {
    async create(projectData, userId) {
      // 1. Crear el proyecto
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          name: projectData.name,
          description: projectData.description,
          readme: projectData.readme,
          created_by: userId,
          updated_at: new Date(),
          closed: false,
        })
        .select()
        .single();

      if (projectError) throw projectError;

      // 2. Crear opciones asociadas
      if (projectData.statuses) {
        const { error } = await supabase.from('statuses').insert(
          projectData.statuses.map((s, i) => ({
            ...s,
            project_id: project.id,
            order: i,
            limit: 5,
            updated_at: new Date(),
          }))
        );
        if (error) throw error;
      }

      if (projectData.labels) {
        const { error } = await supabase.from('labels').insert(
          projectData.labels.map((l) => ({
            ...l,
            project_id: project.id,
            updated_at: new Date(),
          }))
        );
        if (error) throw error;
      }

      if (projectData.priorities) {
        const { error } = await supabase.from('priorities').insert(
          projectData.priorities.map((p) => ({
            ...p,
            project_id: project.id,
            updated_at: new Date(),
          }))
        );
        if (error) throw error;
      }

      if (projectData.sizes) {
        const { error } = await supabase.from('sizes').insert(
          projectData.sizes.map((s) => ({
            ...s,
            project_id: project.id,
            updated_at: new Date(),
          }))
        );
        if (error) throw error;
      }

      return project;
    },

    async update(projectId, updates) {
      const { error } = await supabase
        .from('projects')
        .update({ ...updates, updated_at: new Date() })
        .eq('id', projectId);
      if (error) throw error;
    },

    async delete(projectId) {
      const { error } = await supabase.from('projects').delete().eq('id', projectId);
      if (error) throw error;
    },

    async close(projectId) {
      const { error } = await supabase
        .from('projects')
        .update({ closed: true, updated_at: new Date() })
        .eq('id', projectId);
      if (error) throw error;
    },

    async reopen(projectId) {
      const { error } = await supabase
        .from('projects')
        .update({ closed: false, updated_at: new Date() })
        .eq('id', projectId);
      if (error) throw error;
    },
  },

  fields: {
    async getStatuses(projectId) {
      const { data, error } = await supabase
        .from('statuses')
        .select('*')
        .eq('project_id', projectId)
        .order('order');
      if (error) throw error;
      return data;
    },

    async getLabels(projectId) {
      const { data, error } = await supabase.from('labels').select('*').eq('project_id', projectId);
      if (error) throw error;
      return data;
    },

    async getPriorities(projectId) {
      const { data, error } = await supabase
        .from('priorities')
        .select('*')
        .eq('project_id', projectId)
        .order('order');
      if (error) throw error;
      return data;
    },

    async getSizes(projectId) {
      const { data, error } = await supabase
        .from('sizes')
        .select('*')
        .eq('project_id', projectId)
        .order('order');
      if (error) throw error;
      return data;
    },
  },

  members: {
    async getAll(projectId) {
      const { data, error } = await supabase
        .from('project_members')
        .select(
          `
          user:users (
            id,
            name,
            avatar,
            description,
            links
          )
        `
        )
        .eq('project_id', projectId);

      if (error) throw error;
      return (data || []).map((m) => m.user);
    },

    async getProjectOwner(projectId) {
      const { data, error } = await supabase
        .from('projects')
        .select(
          `
          creator:created_by (
            id,
            name,
            email,
            avatar,
            description,
            links,
            created_at,
            updated_at
          )
        `
        )
        .eq('id', projectId)
        .single();

      if (error) throw error;
      if (!data?.creator) return null;

      const c = data.creator;
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        avatar: c.avatar,
        description: c.description,
        links: c.links,
        created_at: c.created_at,
        updated_at: c.updated_at,
      };
    },
  },

  async getUserProjects(userId) {
    const [ownedProjects, memberProjects] = await Promise.all([
      supabase
        .from('projects')
        .select('*')
        .eq('created_by', userId)
        .order('created_at', { ascending: false }),

      supabase
        .from('project_members')
        .select(`project:projects (*)`)
        .eq('user_id', userId)
        .eq('invitationStatus', 'accepted')
        .order('created_at', { ascending: false })
        .not('project.created_by', 'eq', userId),
    ]);

    if (ownedProjects.error) throw ownedProjects.error;
    if (memberProjects.error) throw memberProjects.error;

    const all = [...ownedProjects.data, ...memberProjects.data.map((r) => r.project)];
    return all;
  },
};
