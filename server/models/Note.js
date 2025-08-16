class Note {
  constructor(id, title, content) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }
  
  update(title, content) {
    this.title = title;
    this.content = content;
    this.updatedAt = new Date().toISOString();
    return this;
  }
  
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Note;
