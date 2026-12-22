// Muestra sintetica Go para primitivos, structs, funciones y etiquetas de bucle.
package palette

import (
	"errors"
	"fmt"
)

type ContrastMetric struct {
	TokenName string
	Index     int
	Ratio     float64
	PassesAA  bool
}

func EvaluateBatch(tokens []string, threshold float64) ([]ContrastMetric, error) {
	if len(tokens) == 0 {
		return nil, errors.New("la lista de tokens no puede estar vacia")
	}

	results := make([]ContrastMetric, 0, len(tokens))
ScanLoop:
	for index, token := range tokens {
		if token == "" {
			continue ScanLoop
		}
		ratio := threshold + float64(index)
		results = append(results, ContrastMetric{
			TokenName: fmt.Sprintf("token-%s", token),
			Ratio:     ratio,
			PassesAA:  ratio >= threshold,
		})
	}
	return results, nil
}
