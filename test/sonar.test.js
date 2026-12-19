import { test } from 'node:test';
import { equal, deepEqual } from 'node:assert';
import { rankIssues, fetchIssues, fetchQualityGate } from '../src/sonar.js';

test('rankIssues orders issues by severity and effort', () => {
  const issues = [
    { key: 'issue1', rule: 'rule1', severity: 'MINOR', message: 'Message 1', component: 'comp1', line: 1, effort: '5' },
    { key: 'issue2', rule: 'rule2', severity: 'BLOCKER', message: 'Message 2', component: 'comp2', line: 2, effort: '10' },
    { key: 'issue3', rule: 'rule3', severity: 'MAJOR', message: 'Message 3', component: 'comp3', line: 3, effort: '15' }
  ];
  
  const ranked = rankIssues(issues);
  
  // BLOCKER should come first
  equal(ranked[0].severity, 'BLOCKER');
  // MAJOR should come second
  equal(ranked[1].severity, 'MAJOR');
  // MINOR should come third
  equal(ranked[2].severity, 'MINOR');
});

test('fetchIssues maps fields correctly using fake fetchImpl', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      issues: [
        {
          key: 'key1',
          rule: 'rule1',
          severity: 'MAJOR',
          message: 'message1',
          component: 'comp1',
          line: '10',
          effort: '20'
        }
      ]
    })
  });
  
  const issues = await fetchIssues({
    baseUrl: 'http://localhost:9000',
    token: 'token123',
    projectKey: 'project1',
    fetchImpl: mockFetch
  });
  
  deepEqual(issues, [
    {
      key: 'key1',
      rule: 'rule1',
      severity: 'MAJOR',
      message: 'message1',
      component: 'comp1',
      line: '10',
      effort: '20'
    }
  ]);
});

test('fetchQualityGate returns status using fake fetchImpl', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      projectStatus: {
        status: 'OK'
      }
    })
  });
  
  const status = await fetchQualityGate({
    baseUrl: 'http://localhost:9000',
    token: 'token123',
    projectKey: 'project1',
    fetchImpl: mockFetch
  });
  
  equal(status, 'OK');
});