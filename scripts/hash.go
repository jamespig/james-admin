package main

import (
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"golang.org/x/crypto/argon2"
	"io"
	"os"
)

func main() {
	password, err := io.ReadAll(io.LimitReader(os.Stdin, 1025))
	if err != nil || len(password) < 12 || len(password) > 1024 {
		os.Exit(1)
	}
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		os.Exit(1)
	}
	hash := argon2.IDKey(password, salt, 2, 19*1024, 1, 32)
	fmt.Printf("$argon2id$v=19$m=19456,t=2,p=1$%s$%s", base64.RawStdEncoding.EncodeToString(salt), base64.RawStdEncoding.EncodeToString(hash))
}
