function createRequest(path: string, init: RequestInit): Request {
  const origin = "http://localhost:8000/";
  // const origin = "https://moodvie-api.fly.dev/";
  const apiPath = "api/";
  const url = `${origin}${apiPath}${path}`;
  init.headers = { ...init.headers, "X-BFF-CSRF": "true" };
  return new Request(url, init);
}

export const MoodvieApi = {
  async suggestMovies(textInput: any) {
    const request = createRequest("movies", {
      method: "POST",
      body: JSON.stringify(textInput),
      headers: {
        "content-type": "application/json",
      },
    });
    const response = await fetch(request);
    if (response.status !== 201) {
      throw new Error("Could not suggest movies");
    }
    const suggestedMovies = await response.json();
    return suggestedMovies;
  },
};
