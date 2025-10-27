import type { User } from '@/types/auth';

const BASE = '/api/users';

export async function listUsers(q?: string): Promise<User[]> {
  const url = new URL(BASE, window.location.origin);
  if (q) url.searchParams.set('q', q);
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error('Falha ao listar usuários');
  return res.json();
}

export async function createUser(payload: {
  name: string;
  email: string;
  phone?: string;
  roleId: User['roleId'];
  permissions: User['permissions'];
  password: string; // BACKEND DEVE HASH: NUNCA GRAVAR EM TEXTO PURO
}): Promise<User> {
  const res = await fetch(BASE, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    try {
      const data = await res.json();
      if (res.status === 409 && (data?.error || data?.message)) {
        throw new Error(data.error || data.message);
      }
    } catch {}
    throw new Error('Falha ao criar usuário');
  }
  return res.json();
}

export async function updateUser(id: string, patch: Partial<Omit<User, 'id'>> & { password?: string }) {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error('Falha ao atualizar usuário');
  return res.json();
}

export async function deleteUser(id: string) {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Falha ao excluir usuário');
}
