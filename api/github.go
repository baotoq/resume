// Package handler serves public GitHub statistics for the resume.
package handler

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"time"
)

type stats struct {
	Repos     int `json:"public_repos"`
	Followers int `json:"followers"`
	Stars     int `json:"stars"`
}

func getJSON(ctx context.Context, url string, dest any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return err
	}
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("GitHub returned %s", resp.Status)
	}
	return json.NewDecoder(resp.Body).Decode(dest)
}

func loadStats(ctx context.Context, profile string) (stats, error) {
	var result stats
	if err := getJSON(ctx, profile, &result); err != nil {
		return stats{}, err
	}
	for page := 1; (page-1)*100 < result.Repos; page++ {
		var repos []struct {
			Fork  bool `json:"fork"`
			Stars int  `json:"stargazers_count"`
		}
		url := fmt.Sprintf("%s/repos?type=owner&per_page=100&page=%d", profile, page)
		if err := getJSON(ctx, url, &repos); err != nil {
			return stats{}, err
		}
		for _, repo := range repos {
			if !repo.Fork {
				result.Stars += repo.Stars
			}
		}
	}
	return result, nil
}

// Reuse results across local requests and warm function invocations.
type statsCache struct {
	sync.Mutex
	value   *stats
	retryAt time.Time
}

func (c *statsCache) get(ctx context.Context, profile string) *stats {
	c.Lock()
	defer c.Unlock()
	if time.Now().Before(c.retryAt) {
		return c.value
	}
	fresh, err := loadStats(ctx, profile)
	if err != nil {
		c.retryAt = time.Now().Add(time.Minute)
		return c.value
	}
	c.value = &fresh
	c.retryAt = time.Now().Add(time.Hour)
	return c.value
}

var cache statsCache

func Handler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()
	result := cache.get(ctx, "https://api.github.com/users/baotoq")
	if result == nil {
		w.Header().Set("Cache-Control", "public, max-age=60, s-maxage=60")
		w.WriteHeader(http.StatusNoContent)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400")
	json.NewEncoder(w).Encode(result)
}
