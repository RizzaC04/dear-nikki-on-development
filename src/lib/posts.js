async function requestPosts(path = '', options = {}) {
  const response = await fetch(`/api/posts${path}`, {
    credentials: 'same-origin',
    ...options,
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Could not connect to the diary service.');
  }

  if (!response.ok) {
    throw new Error(result.error || 'Request failed. Please try again.');
  }

  return result;
}

export async function fetchPosts() {
  const result = await requestPosts('');
  return result.posts || [];
}

export async function createPost(data) {
  const result = await requestPosts('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return result.post;
}

export async function updatePost(id, data) {
  const result = await requestPosts(`/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return result.post;
}

export async function deletePost(id) {
  await requestPosts(`/${id}`, {
    method: 'DELETE',
  });
}
