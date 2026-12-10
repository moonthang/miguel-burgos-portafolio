type GraphQLResponse<T> = {
  data: T;
  errors?: { message: string }[];
};

export async function fetchHygraph<T>(
  query: string,
  variables: Record<string, any> = {},
  locales: string[] = ['en']
): Promise<T> {
  // Usamos el endpoint proporcionado por el usuario como fallback si la variable de entorno no está definida
  const endpoint = process.env.NEXT_PUBLIC_HYGRAPH_ENDPOINT || 'https://us-west-2.cdn.hygraph.com/content/cmdc30l7c084t08wdbnlpe5pw/master';

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  // El token es opcional si la API es pública (Read-only)
  if (process.env.HYGRAPH_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.HYGRAPH_TOKEN}`;
  }
  
  const body = {
    query,
    variables: { ...variables, locales },
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body),
      next: { revalidate: 10 },
    });

    if (!response.ok) {
      console.error(
        'Hygraph request failed:',
        response.status,
        response.statusText
      );
      throw new Error(`Failed to fetch API: ${response.status}`);
    }

    const json: GraphQLResponse<T> = await response.json();

    if (json.errors) {
      console.error('Hygraph API Error:', json.errors);
      throw new Error('Failed to fetch API: GraphQL Errors');
    }

    return json.data;
  } catch (error) {
    console.error('Hygraph fetch error:', error);
    throw error;
  }
}
