package org.example;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "*")
public class TodoController {

    private final List<Todo> todos = new ArrayList<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    // GET /api/todos — returns all todos
    @GetMapping
    public List<Todo> getAllTodos() {
        return todos;
    }

    // POST /api/todos — creates a new todo
    @PostMapping
    public Todo createTodo(@RequestBody Todo todo) {
        todo.setId(idCounter.getAndIncrement());
        todo.setCompleted(false);
        todos.add(todo);
        return todo;
    }

    // PUT /api/todos/{id} — toggles the completed status
    @PutMapping("/{id}")
    public ResponseEntity<Todo> toggleTodo(@PathVariable Long id) {
        return todos.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .map(todo -> {
                    todo.setCompleted(!todo.isCompleted());
                    return ResponseEntity.ok(todo);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/todos/{id} — removes a todo
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTodo(@PathVariable Long id) {
        boolean removed = todos.removeIf(t -> t.getId().equals(id));
        return removed
                ? ResponseEntity.ok().<Void>build()
                : ResponseEntity.notFound().build();
    }
}
