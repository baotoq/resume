// Local development server for the Vercel function.
package main

import (
	"log"
	"net/http"

	handler "github.com/baotoq/resume/api"
)

func main() {
	http.HandleFunc("/api/github", handler.Handler)
	log.Fatal(http.ListenAndServe("127.0.0.1:4322", nil))
}
