package handler

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestStats(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.RequestURI() {
		case "/":
			fmt.Fprint(w, `{"public_repos":101,"followers":9}`)
		case "/repos?type=owner&per_page=100&page=1":
			fmt.Fprint(w, `[{"stargazers_count":7},{"fork":true,"stargazers_count":99}]`)
		case "/repos?type=owner&per_page=100&page=2":
			fmt.Fprint(w, `[{"stargazers_count":2}]`)
		default:
			http.NotFound(w, r)
		}
	}))
	defer server.Close()
	got, err := loadStats(t.Context(), server.URL)
	if err != nil || got != (stats{Repos: 101, Followers: 9, Stars: 9}) {
		t.Fatalf("got %+v, %v", got, err)
	}
}

func TestNoPartialStats(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/" {
			fmt.Fprint(w, `{"public_repos":1}`)
			return
		}
		http.Error(w, "rate limited", http.StatusForbidden)
	}))
	defer server.Close()
	if _, err := loadStats(t.Context(), server.URL); err == nil {
		t.Fatal("expected GitHub error")
	}
}

func TestCacheReusesSuccessfulStatsAndSurvivesRateLimit(t *testing.T) {
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		if calls > 1 {
			http.Error(w, "rate limited", http.StatusForbidden)
			return
		}
		fmt.Fprint(w, `{"public_repos":0,"followers":12}`)
	}))
	defer server.Close()
	var c statsCache
	for i := 0; i < 4; i++ {
		if i == 2 {
			c.retryAt = c.retryAt.Add(-2 * time.Hour)
		}
		got := c.get(t.Context(), server.URL)
		if got == nil || got.Followers != 12 {
			t.Fatalf("unexpected stats: %+v", got)
		}
	}
	if calls != 2 {
		t.Fatalf("got %d GitHub requests, want 2", calls)
	}
}
