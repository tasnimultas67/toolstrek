import { GITHUB_REPOSITORY, GITHUB_REPOSITORY_URL } from "./changelog";

const GITHUB_API_URL = `https://api.github.com/repos/${GITHUB_REPOSITORY}`;
const REVALIDATE_SECONDS = 3600;

const FALLBACK_REPOSITORY = {
  available: false,
  name: GITHUB_REPOSITORY,
  url: GITHUB_REPOSITORY_URL,
  description:
    "A modern collection of free online tools designed to boost productivity for developers and everyday users.",
  defaultBranch: "main",
  license: "MIT",
  stars: null,
  forks: null,
  openIssues: null,
  commitsCount: null,
  releasesCount: null,
  tagsCount: null,
  latestCommit: null,
  pushedAt: null,
  createdAt: null,
};

const getLastPage = (linkHeader) => {
  if (!linkHeader) return null;
  const match = linkHeader.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return match ? Number(match[1]) : null;
};

const fetchGitHub = async (path) => {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`${GITHUB_API_URL}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "ToolsTrek-changelog",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`GitHub API request failed with status ${response.status}`);
  }

  return { data: await response.json(), headers: response.headers };
};

const normalizeCommit = (commit) => {
  if (!commit) return null;
  return {
    sha: commit.sha,
    shortSha: commit.sha?.slice(0, 7) ?? null,
    message: commit.commit?.message?.split("\n")[0] ?? "Commit",
    author: commit.author?.login ?? commit.commit?.author?.name ?? "Unknown author",
    date: commit.commit?.committer?.date ?? commit.commit?.author?.date ?? null,
    url: commit.html_url ?? null,
  };
};

/**
 * Fetches the public repository metadata shown in the changelog's version
 * control panel. Every request is cached for an hour and degrades gracefully
 * when GitHub is rate-limited or unreachable during a build.
 */
export async function getRepositoryOverview() {
  const results = await Promise.allSettled([
    fetchGitHub(""),
    fetchGitHub("/commits?per_page=1&sha=main"),
    fetchGitHub("/releases?per_page=1"),
    fetchGitHub("/tags?per_page=1"),
  ]);

  const [repositoryResult, commitsResult, releasesResult, tagsResult] = results;

  if (repositoryResult.status !== "fulfilled") {
    return FALLBACK_REPOSITORY;
  }

  const repository = repositoryResult.value.data;
  const commits =
    commitsResult.status === "fulfilled" ? commitsResult.value.data : null;
  const releases =
    releasesResult.status === "fulfilled" ? releasesResult.value.data : null;
  const tags = tagsResult.status === "fulfilled" ? tagsResult.value.data : null;

  return {
    available: true,
    name: repository.full_name ?? GITHUB_REPOSITORY,
    url: repository.html_url ?? GITHUB_REPOSITORY_URL,
    description: repository.description ?? FALLBACK_REPOSITORY.description,
    defaultBranch: repository.default_branch ?? "main",
    license: repository.license?.spdx_id ?? "Not specified",
    stars: repository.stargazers_count ?? 0,
    forks: repository.forks_count ?? 0,
    openIssues: repository.open_issues_count ?? 0,
    commitsCount:
      commitsResult.status === "fulfilled"
        ? (getLastPage(commitsResult.value.headers.get("link")) ?? commits?.length ?? 0)
        : null,
    releasesCount:
      releasesResult.status === "fulfilled"
        ? (getLastPage(releasesResult.value.headers.get("link")) ?? releases?.length ?? 0)
        : null,
    tagsCount:
      tagsResult.status === "fulfilled"
        ? (getLastPage(tagsResult.value.headers.get("link")) ?? tags?.length ?? 0)
        : null,
    latestCommit: Array.isArray(commits) ? normalizeCommit(commits[0]) : null,
    pushedAt: repository.pushed_at ?? null,
    createdAt: repository.created_at ?? null,
  };
}
