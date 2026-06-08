package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/cors"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type LoginResponse struct {
	Id   string `bson:"_id" json:"id"`
	Name string `bson:"name" json:"name"`
}

type Notification struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	UserID    string             `bson:"userId" json:"userId"`
	Title     string             `bson:"title" json:"title"`
	Message   string             `bson:"message" json:"message"`
	Read      bool               `bson:"read" json:"read"`
	Timestamp time.Time          `bson:"timestamp" json:"timestamp"`
	Priority  string             `bson:"priority" json:"priority"`
}

type CreateNotificationRequest struct {
	UserID   string `json:"userId"`
	Title    string `json:"title"`
	Message  string `json:"message"`
	Priority string `json:"priority"`
	Read     *bool  `json:"read,omitempty"`
}

type UpdateNotificationRequest struct {
	Title    *string `json:"title"`
	Message  *string `json:"message"`
	Read     *bool   `json:"read"`
	Priority *string `json:"priority"`
}

type Manga struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	UserID      string             `bson:"userId" json:"userId"`
	Name        string             `bson:"name" json:"name"`
	Url         string             `bson:"url" json:"url"`
	Author      string             `bson:"author" json:"author"`
	Image       string             `bson:"image" json:"image"`
	Status      string             `bson:"status" json:"status"`
	Genre     []string             `bson:"genre" json:"genre"`
	Timestamp time.Time            `bson:"timestamp" json:"timestamp"`
}

type CreateMangaRequest struct {
	UserID   string `json:"userId"`
	Name     string `json:"name"`
	Url      string `json:"url"`
	Author   string `json:"author"`
	Image    string `json:"image"`
	Status   string `json:"status"`
	Genre  []string `json:"genre"`
}

type UpdateMangaRequest struct {
	Name     *string `json:"name"`
	Url	     *string `json:"url"`
	Author   *string `json:"author"`
	Image    *string `json:"image"`
	Status   *string `json:"status"`
	Genre  *[]string `json:"genre"`
}

type Server struct {
	notifyColl *mongo.Collection
	userColl   *mongo.Collection
	mangaColl  *mongo.Collection
}

func main() {
	mongoURI := getEnv("MONGO_URI", "mongodb+srv://icarolsl_db_user:jujutsu@ymir.bovtqfk.mongodb.net/?appName=Ymir")
	dbName := getEnv("MONGO_DB", "bayoo")
	port := getEnv("PORT", "8080")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(mongoURI))
	if err != nil {
		log.Fatalf("mongo connect error: %v", err)
	}

	server := &Server{
		notifyColl:     client.Database(dbName).Collection("notifications"),
		userColl: client.Database(dbName).Collection("users"),
		mangaColl: client.Database(dbName).Collection("mangas"),
	}

	r := chi.NewRouter()
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"*"},
		AllowedMethods:   []string{"GET", "POST", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	r.Get("", server.info)

	r.Get("/v1/login", server.listUser)

	r.Get("/v1/notifications", server.listNotifications)
	r.Post("/v1/notifications", server.createNotification)
	r.Patch("/v1/notifications/{id}", server.updateNotification)
	r.Delete("/v1/notifications/{id}", server.deleteNotification)

	r.Get("/v1/manga", server.listMangas)
	r.Post("/v1/manga", server.createManga)
	r.Patch("/v1/manga/{id}", server.updateManga)
	r.Delete("/v1/manga/{id}", server.deleteManga)

	log.Printf("listening on :%s", port)
	if err := http.ListenAndServe(":"+port, r); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if payload == nil {
		return
	}
	if err := json.NewEncoder(w).Encode(payload); err != nil {
		log.Printf("json encode error: %v", err)
	}
}

func getEnv(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func (s *Server) info(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]interface{}{"message": "Ymir API is running",
												       	"routes": []string{
																		      "GET /v1/login?username={username}&password={password}",
																		      "GET /v1/notifications?id={userId}",
																		      "POST /v1/notifications",
																		      "PATCH /v1/notifications/{id}",
																		      "DELETE /v1/notifications/{id}",
																		      "GET /v1/manga?id={userId}",
																		      "POST /v1/manga",
																		      "PATCH /v1/manga/{id}",
																		      "DELETE /v1/manga/{id}",
												  					      },
												 })
}

func (s *Server) listUser(w http.ResponseWriter, r *http.Request) {
	username := r.URL.Query().Get("username")
	password := r.URL.Query().Get("password")
	if username == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "username is required"})
		return
	}
	if password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "password is required"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	var doc bson.M
	err := s.userColl.FindOne(
		ctx,
		bson.M{"username": username, "password": password, "active": true},
		options.FindOne().SetProjection(bson.M{"_id": 1, "name": 1}),
	).Decode(&doc)
	if err == mongo.ErrNoDocuments {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "user not found"})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to fetch user(error: " + err.Error() + ")"})
		return
	}

	id := ""
	if rawID, ok := doc["_id"]; ok {
		id = fmt.Sprint(rawID)
	}
	name, _ := doc["name"].(string)

	writeJSON(w, http.StatusOK, LoginResponse{Id: id, Name: name})
}

func (s *Server) listNotifications(w http.ResponseWriter, r *http.Request) {
	userID := r.URL.Query().Get("id")
	if userID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	cur, err := s.notifyColl.Find(ctx, bson.M{"userId": userID}, options.Find().SetSort(bson.M{"timestamp": -1}))
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to fetch notifications"})
		return
	}
	defer cur.Close(ctx)

	items := make([]Notification, 0)
	if err := cur.All(ctx, &items); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to decode notifications"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"notifications": items})
}

func (s *Server) createNotification(w http.ResponseWriter, r *http.Request) {
	var req CreateNotificationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}
	if req.UserID == "" || req.Title == "" || req.Message == "" || req.Priority == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "userId, title, message, priority are required"})
		return
	}

	read := false
	if req.Read != nil {
		read = *req.Read
	}

	n := Notification{
		UserID:    req.UserID,
		Title:     req.Title,
		Message:   req.Message,
		Read:      read,
		Timestamp: time.Now().UTC(),
		Priority:  req.Priority,
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.notifyColl.InsertOne(ctx, n)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to create notification"})
		return
	}

	if oid, ok := result.InsertedID.(primitive.ObjectID); ok {
		n.ID = oid
	}

	writeJSON(w, http.StatusCreated, n)
}

func (s *Server) updateNotification(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "id")
	if idParam == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}
	objID, err := primitive.ObjectIDFromHex(idParam)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}

	var req UpdateNotificationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	updates := bson.M{}
	if req.Title != nil {
		updates["title"] = *req.Title
	}
	if req.Message != nil {
		updates["message"] = *req.Message
	}
	if req.Read != nil {
		updates["read"] = *req.Read
	}
	if req.Priority != nil {
		updates["priority"] = *req.Priority
	}
	if len(updates) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "no fields to update"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.notifyColl.UpdateOne(ctx, bson.M{"_id": objID}, bson.M{"$set": updates})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to update notification"})
		return
	}
	if result.MatchedCount == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "notification not found"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "updated"})
}

func (s *Server) deleteNotification(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "id")
	if idParam == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}
	objID, err := primitive.ObjectIDFromHex(idParam)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.notifyColl.DeleteOne(ctx, bson.M{"_id": objID})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to delete notification"})
		return
	}
	if result.DeletedCount == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "notification not found"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}

func (s *Server) listMangas(w http.ResponseWriter, r *http.Request) {
	userID := r.URL.Query().Get("id")
	if userID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	cur, err := s.mangaColl.Find(ctx, bson.M{"userId": userID}, options.Find().SetSort(bson.M{"timestamp": -1}))
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to fetch mangas"})
		return
	}
	defer cur.Close(ctx)

	items := make([]Manga, 0)
	if err := cur.All(ctx, &items); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to decode mangas"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"mangas": items})
}

func (s *Server) createManga(w http.ResponseWriter, r *http.Request) {
	var req CreateMangaRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}
	if req.Name == "" || req.Url == "" || req.Author == "" || req.Status == "" || req.Genre == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "name, url, author, status, genre are required"})
		return
	}

	m := Manga{
		Name:    req.Name,
		Url:     req.Url,
		Author:  req.Author,
		Status:  req.Status,
		Image:   req.Image,
		Genre:   req.Genre,
		UserID:  req.UserID,
		Timestamp: time.Now().UTC(),
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.mangaColl.InsertOne(ctx, m)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to create manga"})
		return
	}

	if oid, ok := result.InsertedID.(primitive.ObjectID); ok {
		m.ID = oid
	}

	writeJSON(w, http.StatusCreated, m)
}

func (s *Server) updateManga(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "id")
	if idParam == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}

	objID, err := primitive.ObjectIDFromHex(idParam)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}

	var req CreateMangaRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	updates := bson.M{}
	if req.Name != "" {
		updates["name"] = req.Name
	}
	if req.Url != "" {
		updates["url"] = req.Url
	}
	if req.Author != "" {
		updates["author"] = req.Author
	}
	if req.Status != "" {
		updates["status"] = req.Status
	}
	if req.Image != "" {
		updates["image"] = req.Image
	}
	if req.Genre != nil {
		updates["genre"] = req.Genre
	}
	if len(updates) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "no fields to update"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.mangaColl.UpdateOne(ctx, bson.M{"_id": objID}, bson.M{"$set": updates})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to update manga"})
		return
	}
	if result.MatchedCount == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "manga not found"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "updated"})
}

func (s *Server) deleteManga(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "id")
	if idParam == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id is required"})
		return
	}
	objID, err := primitive.ObjectIDFromHex(idParam)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	result, err := s.mangaColl.DeleteOne(ctx, bson.M{"_id": objID})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to delete manga"})
		return
	}
	if result.DeletedCount == 0 {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "manga not found"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}