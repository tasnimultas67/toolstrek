import { calculateGitHubWorthCents } from "@/lib/githubWorth";
import { checkApiRateLimit } from "../../../../lib/apiRateLimit.js";

const GITHUB_API = "https://api.github.com";
const CONTRIBUTIONS_API = "https://github-contributions.vercel.app/api/v1";
const REPOSITORY_PAGE_SIZE = 100;

function jsonError(error, status) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function isValidUsername(username) {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username);
}

function fetchGitHub(path) {
  return fetch(`${GITHUB_API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ToolsTrek-GitHub-Worth",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(12000),
  });
}

function fetchContributions(username) {
  return fetch(`${CONTRIBUTIONS_API}/${encodeURIComponent(username)}`, {
    headers: { Accept: "application/json", "User-Agent": "ToolsTrek-GitHub-Worth" },
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(20000),
  });
}

function githubErrorMessage(response) {
  if (response.status === 404) return "That GitHub username was not found. Check the spelling and try again.";
  if (response.status === 403 || response.status === 429) return "GitHub is limiting public lookups right now. Please wait and try again.";
  if (response.status >= 500) return "GitHub is having trouble responding. Please try again shortly.";
  return "We could not load that GitHub profile. Please try again.";
}

export async function GET(request) {
  const rateLimitResponse = checkApiRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  const username = new URL(request.url).searchParams.get("username")?.trim() ?? "";
  if (!isValidUsername(username)) {
    return jsonError("Enter a valid GitHub username (1–39 letters, numbers, or single hyphens).", 400);
  }

  try {
    const profileResponse = await fetchGitHub(`/users/${encodeURIComponent(username)}`);
    if (!profileResponse.ok) {
      const status = profileResponse.status === 404 ? 404 : profileResponse.status === 403 || profileResponse.status === 429 ? 429 : 502;
      return jsonError(githubErrorMessage(profileResponse), status);
    }
    const profile = await profileResponse.json();

    const [repositoryResponse, contributionResponse] = await Promise.all([
      fetchGitHub(`/users/${encodeURIComponent(username)}/repos?sort=updated&direction=desc&per_page=${REPOSITORY_PAGE_SIZE}&page=1`),
      fetchContributions(username),
    ]);
    if (!repositoryResponse.ok) {
      const status = repositoryResponse.status === 403 || repositoryResponse.status === 429 ? 429 : 502;
      return jsonError(githubErrorMessage(repositoryResponse), status);
    }
    if (!contributionResponse.ok) {
      return jsonError("Public contribution totals are temporarily unavailable. Please try again shortly.", 503);
    }

    const [repositories, contributionData] = await Promise.all([
      repositoryResponse.json(),
      contributionResponse.json(),
    ]);
    if (!Array.isArray(repositories) || !Array.isArray(contributionData?.years) || !Array.isArray(contributionData?.contributions)) {
      return jsonError("GitHub returned incomplete public profile data. Please try again shortly.", 502);
    }

    const totalStars = repositories.reduce((total, repository) => total + (Number(repository.stargazers_count) || 0), 0);
    const contributions = contributionData.years.reduce((total, year) => total + (Number(year.total) || 0), 0);
    const endDate = new Date().toISOString().slice(0, 10);
    const oldestIncluded = new Date(`${endDate}T00:00:00.000Z`);
    oldestIncluded.setUTCDate(oldestIncluded.getUTCDate() - 370);
    const startDate = oldestIncluded.toISOString().slice(0, 10);
    const contributionDays = contributionData.contributions
      .filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && day.date >= startDate && day.date <= endDate)
      .map((day) => ({
        date: day.date,
        count: Math.max(0, Number(day.count) || 0),
        level: Math.min(4, Math.max(0, Number(day.intensity) || 0)),
      }));
    const worthCents = calculateGitHubWorthCents({ followers: profile.followers, totalStars, contributions });

    return Response.json({
      login: profile.login,
      name: profile.name,
      avatarUrl: profile.avatar_url,
      bio: profile.bio,
      htmlUrl: profile.html_url,
      createdAt: profile.created_at,
      publicRepos: profile.public_repos,
      followers: profile.followers,
      following: profile.following,
      totalStars,
      contributions,
      contributionDays,
      repositoriesScanned: repositories.length,
      repositoryLimitReached: profile.public_repos > REPOSITORY_PAGE_SIZE,
      estimatedWorth: worthCents / 100,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return jsonError(
      timedOut ? "GitHub or the contribution service took too long to respond. Please try again." : "We could not reach the public GitHub data services right now. Please try again shortly.",
      timedOut ? 504 : 502,
    );
  }
}
