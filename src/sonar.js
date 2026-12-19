export async function fetchIssues({ baseUrl, token, projectKey, fetchImpl = fetch }) {
  const url = `${baseUrl}/api/issues/search?componentKeys=${projectKey}&resolved=false&ps=100`;
  
  const headers = {
    'Accept': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetchImpl(url, { headers });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const json = await response.json();
  
  return json.issues.map(issue => ({
    key: issue.key,
    rule: issue.rule,
    severity: issue.severity,
    message: issue.message,
    component: issue.component,
    line: issue.line,
    effort: issue.effort
  }));
}

export async function fetchQualityGate({ baseUrl, token, projectKey, fetchImpl = fetch }) {
  const url = `${baseUrl}/api/qualitygates/project_status?projectKey=${projectKey}`;
  
  const headers = {
    'Accept': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetchImpl(url, { headers });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const json = await response.json();
  
  return json.projectStatus.status;
}

export function rankIssues(issues) {
  // Severity ranking (lower number = higher priority)
  const severityRank = {
    'BLOCKER': 0,
    'CRITICAL': 1,
    'MAJOR': 2,
    'MINOR': 3,
    'INFO': 4
  };
  
  return [...issues].sort((a, b) => {
    // First sort by severity
    const severityDiff = severityRank[a.severity] - severityRank[b.severity];
    if (severityDiff !== 0) {
      return severityDiff;
    }
    
    // Then sort by effort (ascending)
    const effortA = parseInt(a.effort) || 30;
    const effortB = parseInt(b.effort) || 30;
    return effortA - effortB;
  }).map(issue => {
    // Add safe flag for issues that are safe to ignore
    const isSafe = ['MINOR', 'INFO', 'MAJOR'].includes(issue.severity) && 
                  (parseInt(issue.effort) || 30) <= 30;
    
    return {
      ...issue,
      safe: isSafe
    };
  });
}