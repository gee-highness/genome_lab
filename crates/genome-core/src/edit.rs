use std::fmt;
use std::sync::Arc;

use crate::rng::SplitMix64;

const BASES: [u8; 4] = *b"ACGT";

/// One change to a sequence. Positions are 0-based and refer to the sequence
/// as it is after all earlier edits in the log.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Edit {
    Substitute { pos: usize, base: u8 },
    Insert { pos: usize, bases: Vec<u8> },
    Delete { pos: usize, len: usize },
}

#[derive(Debug, PartialEq, Eq)]
pub enum EditError {
    OutOfRange { pos: usize, len: usize },
    InvalidBase(u8),
}

impl fmt::Display for EditError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            EditError::OutOfRange { pos, len } => {
                write!(f, "position {pos} is outside a sequence of length {len}")
            }
            EditError::InvalidBase(b) => {
                write!(f, "invalid base {:?} (use A, C, G or T)", *b as char)
            }
        }
    }
}

impl std::error::Error for EditError {}

fn check_base(b: u8) -> Result<(), EditError> {
    if BASES.contains(&b) {
        Ok(())
    } else {
        Err(EditError::InvalidBase(b))
    }
}

/// A reference sequence shared by reference, plus an edit log.
#[derive(Clone, Debug)]
pub struct EditedSequence {
    reference: Arc<[u8]>,
    edits: Vec<Edit>,
}

impl EditedSequence {
    /// Build from ASCII A/C/G/T (upper case).
    pub fn new(reference: &str) -> Result<Self, EditError> {
        let bytes = reference.as_bytes();
        bytes.iter().try_for_each(|&b| check_base(b))?;
        Ok(Self {
            reference: bytes.into(),
            edits: Vec::new(),
        })
    }

    pub fn reference(&self) -> &[u8] {
        &self.reference
    }

    pub fn edits(&self) -> &[Edit] {
        &self.edits
    }

    /// Apply the log and return the current sequence.
    pub fn materialize(&self) -> Vec<u8> {
        let mut seq = self.reference.to_vec();
        for e in &self.edits {
            match e {
                Edit::Substitute { pos, base } => seq[*pos] = *base,
                Edit::Insert { pos, bases } => {
                    seq.splice(*pos..*pos, bases.iter().copied());
                }
                Edit::Delete { pos, len } => {
                    seq.drain(*pos..*pos + *len);
                }
            }
        }
        seq
    }

    pub fn len(&self) -> usize {
        self.materialize().len()
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    /// Validate against the current sequence and append to the log.
    pub fn apply(&mut self, edit: Edit) -> Result<(), EditError> {
        let len = self.len();
        match &edit {
            Edit::Substitute { pos, base } => {
                check_base(*base)?;
                if *pos >= len {
                    return Err(EditError::OutOfRange { pos: *pos, len });
                }
            }
            Edit::Insert { pos, bases } => {
                bases.iter().try_for_each(|&b| check_base(b))?;
                if *pos > len {
                    return Err(EditError::OutOfRange { pos: *pos, len });
                }
            }
            Edit::Delete { pos, len: n } => {
                if pos.saturating_add(*n) > len {
                    return Err(EditError::OutOfRange { pos: *pos, len });
                }
            }
        }
        self.edits.push(edit);
        Ok(())
    }

    /// Undo the last edit (the "you can always rewind" rule).
    pub fn undo(&mut self) -> Option<Edit> {
        self.edits.pop()
    }

    /// Apply many substitutions at once, validating against the current sequence.
    /// Returns how many were applied. Nothing is applied if any position or base is invalid.
    pub fn apply_substitutions(
        &mut self,
        subs: impl IntoIterator<Item = (usize, u8)>,
    ) -> Result<usize, EditError> {
        let len = self.len();
        let subs: Vec<_> = subs.into_iter().collect();
        for &(pos, base) in &subs {
            check_base(base)?;
            if pos >= len {
                return Err(EditError::OutOfRange { pos, len });
            }
        }
        let n = subs.len();
        self.edits.extend(
            subs.into_iter()
                .map(|(pos, base)| Edit::Substitute { pos, base }),
        );
        Ok(n)
    }

    /// Apply random point substitutions. Same seed + same input = same result.
    /// `rate` is the chance per base, between 0 and 1.
    pub fn mutate_random(&mut self, rate: f64, seed: u64) -> usize {
        let mut rng = SplitMix64::new(seed);
        let current = self.materialize();
        let mut count = 0;
        for (pos, &old) in current.iter().enumerate() {
            if rng.next_f64() < rate {
                let mut new = BASES[(rng.next_u64() % 4) as usize];
                while new == old {
                    new = BASES[(rng.next_u64() % 4) as usize];
                }
                self.edits.push(Edit::Substitute { pos, base: new });
                count += 1;
            }
        }
        count
    }
}
