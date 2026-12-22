/* Muestra sintetica C para preprocesador, macros, primitivos y structs. */
#include <stddef.h>
#include <stdio.h>

#define MIN_CONTRAST_AA 4.5
#define PASSES_WCAG(ratio) ((ratio) >= MIN_CONTRAST_AA)

typedef struct {
    const char *label;
    double contrast_ratio;
    int is_accessible;
} ContrastRecord;

void report_metric(const ContrastRecord *record, size_t index) {
    if (record == NULL) {
        return;
    }
    int status = PASSES_WCAG(record->contrast_ratio);
    printf("[%zu] %s -> %.2f (ok=%d)\n", index, record->label, record->contrast_ratio, status);
}
